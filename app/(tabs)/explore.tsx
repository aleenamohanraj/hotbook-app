import BookingCard, { Booking } from '@/components/BookingCard';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { bookingService } from '@/services/bookingService';
import * as FileSystem from 'expo-file-system/legacy';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import {
  ArrowLeft,
  Plus
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const STATUS_TABS = ['Upcoming', 'Completed', 'Cancelled'] as const;
type StatusTab = typeof STATUS_TABS[number];

export default function BookingsScreen() {
  const router = useRouter();
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<StatusTab>('Upcoming');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, [activeTab]);

  const fetchBookings = async () => {
    if (!token) {
      setBookings([]);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      let response: any;
      if (activeTab === 'Completed') {
        response = await bookingService.getCompletedBookings(token);
      } else {
        response = await bookingService.getMyBookings(token);
      }

      if (response) {
        const arr = Array.isArray(response) ? response :
          Array.isArray(response.data) ? response.data :
            (response.data && Array.isArray(response.data.data) ? response.data.data : []);
        setBookings(arr as unknown as Booking[]);
      }
    } catch (error: any) {
      if (error?.status !== 401) {
        console.error('Failed to fetch bookings:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadInvoice = async (bookingId: number | string) => {
    try {
      if (!token) return;

      const fileUrl = bookingService.getInvoiceUrl(bookingId);
      const fileName = `Invoice_${bookingId}.pdf`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      console.log('[DEBUG] Starting download from:', fileUrl);

      const downloadResumable = FileSystem.createDownloadResumable(
        fileUrl,
        fileUri,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/pdf',
          },
        }
      );

      const result = await downloadResumable.downloadAsync();

      if (result && result.uri) {
        console.log('[DEBUG] Download finished:', result.uri);

        if (Platform.OS === 'android') {
          try {
            const permissions = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
            if (permissions.granted) {
              const base64 = await FileSystem.readAsStringAsync(result.uri, { encoding: FileSystem.EncodingType.Base64 });
              const createdUri = await FileSystem.StorageAccessFramework.createFileAsync(permissions.directoryUri, fileName, 'application/pdf');
              await FileSystem.writeAsStringAsync(createdUri, base64, { encoding: FileSystem.EncodingType.Base64 });
              Alert.alert('Download Complete', 'Your invoice has been saved to your device.');
            } else {
              Alert.alert('Permission Denied', 'Unable to save invoice to your device.');
            }
          } catch (e) {
            console.error('Failed to save via SAF:', e);
            Alert.alert('Error', 'Failed to save the invoice.');
          }
        } else {
          // Check if sharing is available (standard flow for iOS "Save to Files")
          const isSharingAvailable = await Sharing.isAvailableAsync();
          if (isSharingAvailable) {
            await Sharing.shareAsync(result.uri, { UTI: 'com.adobe.pdf', mimeType: 'application/pdf' });
          } else {
            Alert.alert('Download Finished', `Invoice saved to ${result.uri}`);
          }
        }
      }
    } catch (error) {
      console.error('Failed to download invoice:', error);
      Alert.alert('Error', 'Failed to download invoice. Please try again later.');
    }
  };

  const filteredBookings = bookings.filter(b => {
    const stayLower = b?.stay_status?.toLowerCase() || '';
    const statusLower = b?.status?.toLowerCase() || '';

    if (activeTab === 'Upcoming') return stayLower === 'upcoming' || statusLower === 'confirmed';
    if (activeTab === 'Completed') return true; // Already filtered by API
    if (activeTab === 'Cancelled') return statusLower === 'cancelled' || stayLower === 'cancelled';
    return false;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
          <ArrowLeft size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Details</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Plus size={24} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Top Status Tabs */}
      <View style={styles.tabsWrapper}>
        <View style={styles.tabsContainer}>
          {STATUS_TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Bookings List */}
      {isLoading ? (
        <View style={[styles.emptyState, { marginTop: 50 }]}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
          {filteredBookings.length > 0 ? (
            filteredBookings.map((booking, index) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                isInitiallyExpanded={index === 0}
                onManage={() => router.push(`/booking-details/${booking.id}`)}
                onDownload={() => handleDownloadInvoice(booking.id)}
                onReview={() => router.push({
                  pathname: '/rate-stay',
                  params: {
                    booking_id: booking.id,
                    property_id: booking.property_id,
                    property_name: booking.property_name,
                    check_in: booking.check_in,
                    check_out: booking.check_out
                  }
                })}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No {activeTab.toLowerCase()} bookings found.</Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 15,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0D1B34',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  tabsWrapper: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  tabText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  tabTextActive: {
    color: Colors.primary,
    fontWeight: '800',
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  emptyState: {
    marginTop: 100,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '500',
  },
});
