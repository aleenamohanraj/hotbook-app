import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { BookingDetailsResponse, bookingService } from '@/services/bookingService';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MapPin, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function BookingDetailsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { id } = useLocalSearchParams();
    const [bookingData, setBookingData] = useState<BookingDetailsResponse['data'] | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchBookingDetails();
        }
    }, [id]);

    const fetchBookingDetails = async () => {
        try {
            setIsLoading(true);
            const response = await bookingService.getBookingDetails(id as string, token);
            if (response.status === 'success') {
                setBookingData(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch booking details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCancelBooking = () => {
        Alert.alert(
            'Cancel Booking',
            'Are you sure you want to cancel this booking? This action cannot be undone.',
            [
                { text: 'No', style: 'cancel' },
                {
                    text: 'Yes, Cancel',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const response = await bookingService.cancelBooking(id as string, token);
                            if (response.status === 'success') {
                                Alert.alert('Success', 'Booking cancelled successfully');
                                router.back();
                            } else {
                                Alert.alert('Error', response.message || 'Failed to cancel booking');
                            }
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'An unexpected error occurred');
                        }
                    }
                }
            ]
        );
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!bookingData) return null;

    const { booking_details, room_details, guest_details } = bookingData;

    return (
        <View style={styles.container}>
            {/* Standard Header Style */}
            <SafeAreaView style={styles.topHeader}>
                <TouchableOpacity onPress={() => router.back()} style={styles.circularBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Booking Details</Text>
                <View style={{ width: 48 }} />
            </SafeAreaView>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Hotel Summary Section */}
                <View style={styles.sectionContainer}>
                    <View style={styles.hotelMainCard}>
                        <Image source={{ uri: room_details.property_image }} style={styles.hotelImage} />
                        <View style={styles.hotelOverlay}>
                            <View style={styles.statusBadge}>
                                <View style={[styles.statusDot, { backgroundColor: booking_details.status === 'confirmed' ? '#22C55E' : '#F59E0B' }]} />
                                <Text style={styles.statusText}>{booking_details.status.toUpperCase()}</Text>
                            </View>
                        </View>
                        <View style={styles.hotelInfoContent}>
                            <Text style={styles.hotelTitle}>{room_details.property_name}</Text>
                            <View style={styles.detailRow}>
                                <MapPin size={16} color={Colors.primary} />
                                <Text style={styles.detailText}>{room_details.city}, {room_details.state}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Star size={16} color="#F59E0B" fill="#F59E0B" />
                                <Text style={styles.detailText}>{room_details.rating} Rating • {booking_details.stay_status}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Reservation Summary Section (CLEAN STANDARD LAYOUT) */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitleHeader}>Reservation Summary</Text>
                    <View style={styles.infoCard}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Booking ID</Text>
                            <Text style={styles.summaryValue}>{booking_details.booking_number || `#${booking_details.id} `}</Text>
                        </View>
                        <View style={styles.cardDivider} />

                        {/* New Date Row matching Image */}
                        <View style={styles.datesContainer}>
                            <View style={styles.dateBlock}>
                                <Text style={styles.dateSub}>Check-In Date</Text>
                                <Text style={styles.dateMain}>{new Date(booking_details.check_in).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</Text>
                            </View>
                            <View style={styles.nightSeparator}>
                                <View style={styles.separatorLine} />
                                <View style={styles.nightPill}>
                                    <Text style={styles.nightPillText}>
                                        {Math.ceil(Math.abs(new Date(booking_details.check_out).getTime() - new Date(booking_details.check_in).getTime()) / (1000 * 60 * 60 * 24))} Night
                                    </Text>
                                </View>
                                <View style={styles.separatorLine} />
                            </View>
                            <View style={styles.dateBlock}>
                                <Text style={styles.dateSub}>Check-Out Date</Text>
                                <Text style={styles.dateMain}>{new Date(booking_details.check_out).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</Text>
                            </View>
                        </View>

                        <View style={styles.cardDivider} />
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Room Type</Text>
                            <Text style={styles.summaryValue}>{room_details.room_type}</Text>
                        </View>
                        <View style={styles.cardDivider} />
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Total Amount</Text>
                            <Text style={styles.totalPrice}>₹{booking_details.total_amount}</Text>
                        </View>
                    </View>
                </View>

                {/* Guest Information Section (SEPARATE CARDS) */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitleHeader}>Guest Information</Text>
                    {guest_details.map((guest, index) => {
                        const isPrimary = guest.guest_type === 'primary';
                        return (
                            <View key={index} style={[styles.infoCard, { marginBottom: 15 }]}>
                                <View style={styles.summaryRow}>
                                    <Text style={styles.summaryLabel}>
                                        {isPrimary ? 'Primary Guest' : `Guest ${index + 1} `}
                                    </Text>
                                    <Text style={styles.summaryValue}>{guest.first_name} {guest.last_name}</Text>
                                </View>

                                {isPrimary && (
                                    <>
                                        <View style={styles.cardDivider} />
                                        <View style={styles.summaryRow}>
                                            <Text style={styles.summaryLabel}>Contact Email</Text>
                                            <Text style={styles.summaryValue}>{guest.email}</Text>
                                        </View>
                                        <View style={styles.cardDivider} />
                                        <View style={styles.summaryRow}>
                                            <Text style={styles.summaryLabel}>Mobile Number</Text>
                                            <Text style={styles.summaryValue}>{guest.mobile_number}</Text>
                                        </View>
                                    </>
                                )}
                            </View>
                        );
                    })}
                </View>
            </ScrollView>

            {/* Bottom Actions Bar */}
            <View style={styles.footerActions}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backFooterBtn}
                >
                    <Text style={styles.backFooterBtnText}>Go Back</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={handleCancelBooking}
                    style={styles.cancelFooterBtn}
                >
                    <Text style={styles.cancelFooterBtnText}>Cancel Booking</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    topHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 10,
        backgroundColor: '#FAF7F2',
    },
    circularBtn: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAF7F2',
    },
    sectionContainer: {
        paddingHorizontal: 20,
        marginTop: 25,
    },
    sectionTitleHeader: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 20,
    },
    hotelMainCard: {
        backgroundColor: '#fff',
        borderRadius: 32,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 5,
    },
    hotelImage: {
        width: '100%',
        height: 200,
    },
    hotelOverlay: {
        position: 'absolute',
        top: 15,
        left: 15,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#475569',
    },
    hotelInfoContent: {
        padding: 20,
    },
    hotelTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 12,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    detailText: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.02,
        shadowRadius: 10,
        elevation: 1,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
    },
    summaryLabel: {
        fontSize: 14,
        color: '#94A3B8',
        fontWeight: '600',
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D1B34',
    },
    totalPrice: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.primary,
    },
    cardDivider: {
        height: 1,
        backgroundColor: '#F8FAFC',
    },
    datesContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 15,
        paddingHorizontal: 5,
    },
    dateBlock: {
        flex: 1,
    },
    dateSub: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
        marginBottom: 8,
    },
    dateMain: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0D1B34',
    },
    nightSeparator: {
        flex: 0.8,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
    },
    separatorLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#FFE4E6',
    },
    nightPill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 15,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ED3F5E',
        marginHorizontal: 4,
    },
    nightPillText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#ED3F5E',
    },
    guestListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
    },
    guestIconBox: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    guestName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0D1B34',
    },
    guestType: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    primaryExtraPanel: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
        marginTop: 5,
        marginBottom: 15,
        gap: 8,
    },
    extraFieldRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    extraFieldLabel: {
        fontSize: 11,
        color: '#94A3B8',
        fontWeight: '600',
    },
    extraFieldValue: {
        fontSize: 11,
        fontWeight: '700',
        color: '#0D1B34',
    },
    footerActions: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 30,
        backgroundColor: '#fff',
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    backFooterBtn: {
        flex: 1,
        height: 54,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    backFooterBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#64748B',
    },
    cancelFooterBtn: {
        flex: 1.5,
        height: 54,
        borderRadius: 16,
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cancelFooterBtnText: {
        fontSize: 16,
        fontWeight: '800',
        color: '#E11D48',
    },
});
