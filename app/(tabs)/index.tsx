import HotelCard from '@/components/HotelCard';
import SaveToCollectionModal from '@/components/SaveToCollectionModal';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSaved } from '@/context/SavedContext';
import { useSearch } from '@/context/SearchContext';
import { DealOfTheDay, HomeData, homeService } from '@/services/homeService';
import { Notification, notificationService } from '@/services/notificationService';
import { useFocusEffect } from '@react-navigation/native';
import { Image, ImageBackground } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Bell, Calendar, Heart, Search, Users } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const HEADER_IMAGE = require('../../assets/images/pexels-asadphoto-14615249 1.png'); // Need to ensure it exists or use URI


export default function HomeScreen() {
  const router = useRouter();
  const { user, token } = useAuth();
  const {
    location,
    checkIn,
    checkOut,
    totalRooms,
    totalAdults,
    totalChildren
  } = useSearch();
  const { isSavedInAnyCollection } = useSaved();
  const [tripType, setTripType] = useState('Travel');
  const [selectedHotelToSave, setSelectedHotelToSave] = useState<string | null>(null);
  const [homeData, setHomeData] = useState<HomeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasUnreadNotifications, setHasUnreadNotifications] = useState(false);
  const [deals, setDeals] = useState<DealOfTheDay[]>([]);
  const [countdown, setCountdown] = useState('00:00:00');
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Live countdown update
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const nextUpdate = new Date();
      nextUpdate.setHours(24, 0, 0, 0); // To midnight
      const diff = Math.max(0, Math.floor((nextUpdate.getTime() - now.getTime()) / 1000));
      const h = String(Math.floor(diff / 3600)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const s = String(diff % 60).padStart(2, '0');
      setCountdown(`${h}:${m}:${s}`);
    };
    tick();
    countdownRef.current = setInterval(tick, 1000);
    return () => { if (countdownRef.current) clearInterval(countdownRef.current); };
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchHomeData();
      fetchNotifications();
      fetchDeals();
    }, [token])
  );

  const fetchHomeData = async () => {
    try {
      setIsLoading(true);

      // Try to get user coordinates
      let coords: { latitude: number; longitude: number } | undefined;
      const { status } = await Location.getForegroundPermissionsAsync();

      if (status === 'granted') {
        try {
          const loc = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced
          });
          coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
        } catch (e) {
          console.warn("Could not get current position", e);
        }
      }

      const response = await homeService.getHomeData(token, coords?.latitude, coords?.longitude, 50);
      if (response.success) {
        setHomeData(response.data);
      }
    } catch (error: any) {
      if (error?.status !== 401) {
        console.error('Failed to fetch home data:', error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Added fetchNotifications function
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const response = await notificationService.getNotifications(token);
      if (response.status === 'success' && response.data) {
        const unread = response.data.some((n: Notification) => !n.is_read);
        setHasUnreadNotifications(unread);
      }
    } catch (error: any) {
      if (error?.status !== 401) {
        console.error('Failed to fetch notifications:', error);
      }
    }
  };

  const fetchDeals = async () => {
    try {
      const response = await homeService.getDealsOfTheDay(token);
      if (response.status === 'success') {
        setDeals(response.data);
      }
    } catch (error: any) {
      if (error?.status !== 401) {
        console.error('Failed to fetch deals:', error);
      }
    }
  };

  const handleDealFavPress = (id: string) => {
    setSelectedHotelToSave(id);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const renderSectionHeader = (title: string, onPress?: () => void, showSeeAll: boolean = true) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {showSeeAll && (
        <TouchableOpacity onPress={onPress}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <ImageBackground
          source={HEADER_IMAGE}
          style={styles.headerBackground}
        >
          <SafeAreaView>
            <View style={styles.headerTop}>
              <View style={styles.headerIconContainer}>
                <TouchableOpacity style={styles.headerIcon} onPress={() => router.push('/notifications')}>
                  <Bell size={24} color="#fff" />
                  {hasUnreadNotifications && <View style={styles.notifBadge} />}
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>

          {/* Booking Card */}
          <View style={styles.bookingCard}>
            {/* Destination Pill */}
            <TouchableOpacity
              style={styles.inputPill}
              onPress={() => router.push('/search-destination')}
            >
              <Search size={22} color={Colors.primary} style={styles.pillIcon} />
              <Text style={location ? styles.pillText : styles.pillPlaceholder}>
                {location || 'Enter Destination'}
              </Text>
            </TouchableOpacity>

            {/* Date Row */}
            <TouchableOpacity
              style={styles.pillRow}
              onPress={() => router.push('/select-dates')}
            >
              <View style={[styles.inputPill, { flex: 1, marginRight: 8 }]}>
                <Calendar size={20} color={Colors.primary} style={styles.pillIcon} />
                <Text style={styles.pillText}>{checkIn ? formatDate(checkIn) : 'Check-in'}</Text>
              </View>
              <View style={[styles.inputPill, { flex: 1, marginLeft: 8 }]}>
                <Calendar size={20} color={Colors.primary} style={styles.pillIcon} />
                <Text style={styles.pillText}>{checkOut ? formatDate(checkOut) : 'Check-out'}</Text>
              </View>
            </TouchableOpacity>

            {/* Guest Pill */}
            <TouchableOpacity
              style={[styles.inputPill, { marginBottom: 40 }]}
              onPress={() => router.push('/select-room')}
            >
              <Users size={22} color={Colors.primary} style={styles.pillIcon} />
              <Text style={styles.pillText}>
                {`${totalRooms} Room ${totalAdults} Adults${totalChildren > 0 ? ` & ${totalChildren} Kids` : ''}`}
              </Text>
            </TouchableOpacity>

            {/* Floating Search Button */}
            <TouchableOpacity
              style={styles.floatingSearchBtn}
              onPress={() => router.push('/search-results')}
            >
              <LinearGradient
                colors={[Colors.primary, '#FB7185']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.searchGradient}
              >
                <Text style={styles.searchBtnText}>Search</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ImageBackground>

        <View style={styles.mainContent}>
          {/* Recent Searches */}
          {homeData?.recent_searches && homeData.recent_searches.length > 0 && (
            <>
              <Text style={styles.sectionTitleMain}>Recent Searches</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPadding}>
                {homeData.recent_searches.map((search) => (
                  <View key={search.id} style={styles.recentCard}>
                    <View style={styles.recentIcon}>
                      <Calendar size={20} color={Colors.primary} />
                    </View>
                    <View>
                      <Text style={styles.recentLabel}>Hotels</Text>
                      <Text style={styles.recentLocation}>{search.hotel || search.destination}</Text>
                      <Text style={styles.recentDetails}>{`${formatDate(search.check_in)} - ${formatDate(search.check_out)}`}</Text>
                      <Text style={styles.recentDetails}>
                        {`${search.rooms} Room, ${search.adults} Adults${search.children > 0 ? ` & ${search.children} Kids` : ''}${search.infants && search.infants > 0 ? ` & ${search.infants} Infants` : ''}`}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </>
          )}

          {/* Loading state indicator */}
          {isLoading && (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <ActivityIndicator size="large" color={Colors.primary} />
            </View>
          )}

          {/* Deal Of The Day */}
          {deals.length > 0 && (
            <>
              {renderSectionHeader(
                'Deal Of The Day',
                () => router.push('/deals-of-the-day'),
                deals.length > 3
              )}
              {deals.slice(0, 3).map((deal) => (
                <TouchableOpacity
                  key={deal.id}
                  style={styles.dealContainer}
                  activeOpacity={0.92}
                  onPress={() => router.push({ pathname: '/hotel-details', params: { id: deal.property.id } })}
                >
                  {/* Property Image */}
                  <Image
                    source={{ uri: deal.property.image }}
                    style={styles.dealImage}
                  />
                  {/* Discount Badge */}
                  <View style={styles.dealBadge}>
                    <Text style={styles.dealBadgeText}>{deal.discount_label}</Text>
                  </View>
                  {/* Favourite btn */}
                  <TouchableOpacity
                    style={styles.favBtn}
                    onPress={() => handleDealFavPress(deal.property.id.toString())}
                  >
                    <Heart
                      size={20}
                      color={isSavedInAnyCollection(deal.property.id.toString()) ? '#EF4444' : '#fff'}
                      fill={isSavedInAnyCollection(deal.property.id.toString()) ? '#EF4444' : 'transparent'}
                    />
                  </TouchableOpacity>
                  {/* Info overlay */}
                  <View style={styles.dealOverlay}>
                    <View style={styles.dealRedBox}>
                      <Text style={styles.dealLabel}>Deal Of{"\n"}The Day</Text>
                      <Text style={styles.dealCountdown}>{countdown}</Text>
                    </View>
                    <View style={styles.dealInfo}>
                      <Text style={styles.dealHotelName} numberOfLines={1}>{deal.property.name}</Text>
                      <Text style={styles.dealLocation} numberOfLines={1}>{deal.property.location}</Text>
                      <View style={styles.dealPriceRow}>
                        <Text style={styles.dealOriginalPrice}>₹{deal.pricing.original_price}</Text>
                        <Text style={styles.dealDiscountedPrice}>₹{deal.pricing.discounted_price}</Text>
                        <View style={styles.dealRatingBadge}>
                          <Text style={styles.dealRatingText}>★ {(deal.property as any).review_rating?.score || (typeof deal.property.rating === 'object' ? (deal.property.rating as any).average : deal.property.rating) || 0}</Text>
                        </View>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}

          {/* Trending Locations */}
          {homeData?.trending_locations && (
            <>
              {renderSectionHeader(
                'Trending Locations',
                () => router.push('/trending-locations'),
                homeData.trending_locations.length > 3
              )}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPadding}>
                {homeData.trending_locations.slice(0, 3).map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.trendingItem}
                    onPress={() => router.push({ pathname: '/search-results', params: { location: item.location } })}
                  >
                    <Image source={{ uri: item.image }} style={styles.trendingImage} />
                    <Text style={styles.trendingName}>{item.location}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          {/* Nearby Hotels */}
          {homeData?.nearby_hotels && (
            <>
              {renderSectionHeader(
                'Nearby Hotels',
                () => router.push('/nearby-hotels'),
                homeData.nearby_hotels.length > 3
              )}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPadding}>
                {homeData.nearby_hotels
                  .filter(hotel => {
                    const distance = parseFloat(hotel.distance_label);
                    return isNaN(distance) || distance <= 50;
                  })
                  .slice(0, 3)
                  .map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      horizontal={true}
                      hotel={{
                        id: hotel.id.toString(),
                        name: hotel.hotel_name,
                        location: hotel.address,
                        distance: hotel.distance_label,
                        rating: (hotel as any).review_rating?.score || (typeof hotel.rating === 'object' ? (hotel.rating as any).average : hotel.rating) || 0,
                        price: typeof hotel.price.amount === 'string' ? parseFloat(hotel.price.amount) : hotel.price.amount,
                        photos: [hotel.image],
                        isFreeCancellation: true,
                        isWifi: true,
                        isBreakfast: true,
                      }}
                      onSavePress={() => setSelectedHotelToSave(hotel.id.toString())}
                      onPress={() => router.push({ pathname: '/hotel-details', params: { id: hotel.id } })}
                    />
                  ))}
              </ScrollView>
            </>
          )}

          {/* Offers */}
          {homeData?.offers && (
            <>
              {renderSectionHeader(
                'Hotbook Offers',
                () => router.push('/hotbook-offers'),
                homeData.offers.length > 3
              )}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPadding}>
                {homeData.offers.slice(0, 3).map((offer) => (
                  <View key={offer.id} style={styles.offerCard}>
                    <LinearGradient colors={offer.id % 2 === 0 ? ['#4F46E5', '#3730A3'] : ['#EC4899', '#BE185D']} style={styles.offerGradient}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.offerTitle}>{offer.title}</Text>
                        <Text style={styles.offerText} numberOfLines={2}>{offer.description}</Text>
                      </View>
                      <TouchableOpacity style={styles.offerBtn}>
                        <Text style={[styles.offerBtnText, { color: offer.id % 2 === 0 ? '#3730A3' : '#BE185D' }]}>Claim</Text>
                      </TouchableOpacity>
                    </LinearGradient>
                  </View>
                ))}
              </ScrollView>
            </>
          )}

          {/* Trending Blogs */}
          {homeData?.trending_blogs && (
            <>
              {renderSectionHeader(
                'Trending Blogs',
                () => router.push('/trending-blogs'),
                homeData.trending_blogs.length > 3
              )}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPadding}>
                {homeData.trending_blogs.slice(0, 3).map((blog) => (
                  <TouchableOpacity
                    key={blog.id}
                    style={[styles.blogCard, { width: 280, marginRight: 16, marginHorizontal: 0 }]}
                    onPress={() => router.push({ pathname: '/blog-details/[id]', params: { id: blog.id.toString() } })}
                  >
                    <Image source={{ uri: blog.image }} style={styles.blogImage} />
                    <View style={styles.blogContent}>
                      <Text style={styles.blogTitle} numberOfLines={2}>{blog.title}</Text>
                      <Text style={styles.blogMeta}>{blog.date} • By Admin</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Save to Collection Modal */}
      <SaveToCollectionModal
        isVisible={!!selectedHotelToSave}
        hotelId={selectedHotelToSave || ''}
        onClose={() => setSelectedHotelToSave(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerBackground: {
    width: '100%',
    height: 350,
    paddingBottom: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingTop: 35,
    marginBottom: 20,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIconContainer: {
    flexDirection: 'row',
  },
  notifBadge: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  bookingCard: {
    backgroundColor: '#fff',
    marginTop: 50,
    marginHorizontal: 24,
    borderRadius: 60,
    padding: 24,
    paddingBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#FFEDD5', // Light orange/peach border from mockup
  },
  pillRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  inputPill: {
    backgroundColor: '#f1f1f19f', // Light grey matching design
    borderRadius: 35,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  pillIcon: {
    marginRight: 15,
  },
  pillPlaceholder: {
    color: '#94A3B8',
    fontSize: 16,
    fontWeight: '500',
  },
  pillText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
  floatingSearchBtn: {
    position: 'absolute',
    bottom: -35,
    alignSelf: 'center',
    width: '85%',
    height: 70,
    borderRadius: 35,
    overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#FFEDD5', // Thin border matching the card notch effect
  },
  searchGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  mainContent: {
    paddingTop: 180,
  },
  sectionTitleMain: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 24,
    marginBottom: 16,
  },
  recentScroll: {
    marginBottom: 30,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 20,
    marginRight: 16,
    width: 260, // Increased width to accommodate extra text
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  recentIcon: {
    width: 44, // Slightly larger icon container
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  recentLabel: {
    fontSize: 10,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  recentLocation: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  recentDetails: {
    fontSize: 10,
    color: '#94A3B8',
  },
  dealContainer: {
    marginHorizontal: 24,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#fff',
    marginBottom: 16,
    height: 200,
    position: 'relative',
  },
  dealImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  dealBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  dealBadgeText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
  },
  dealOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    padding: 12,
    alignItems: 'center',
  },
  dealRedBox: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 72,
  },
  dealLabel: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 17,
  },
  dealCountdown: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 3,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  dealInfo: {
    flex: 1,
  },
  dealHotelName: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
    marginBottom: 2,
  },
  dealLocation: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginBottom: 6,
  },
  dealPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dealOriginalPrice: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
    textDecorationLine: 'line-through',
  },
  dealDiscountedPrice: {
    color: '#4ADE80',
    fontWeight: '800',
    fontSize: 16,
  },
  dealRatingBadge: {
    backgroundColor: '#F59E0B',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginLeft: 'auto',
  },
  dealRatingText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 11,
  },
  favBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  seeAllText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  horizontalPadding: {
    paddingLeft: 24,
    paddingRight: 8,
    paddingBottom: 24,
  },
  trendingItem: {
    marginRight: 16,
  },
  trendingImage: {
    width: 140,
    height: 100,
    borderRadius: 20,
    marginBottom: 8,
  },
  trendingName: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  verticalList: {
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  offerCard: {
    width: 280,
    marginRight: 16,
    borderRadius: 24,
    overflow: 'hidden',
    height: 120,
  },
  offerGradient: {
    flex: 1,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 4,
  },
  offerText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '600',
  },
  offerBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  offerBtnText: {
    color: '#3730A3',
    fontWeight: 'bold',
    fontSize: 12,
  },
  blogCard: {
    marginHorizontal: 24,
    backgroundColor: '#fff',
    borderRadius: 20,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  blogImage: {
    width: 100,
    height: 100,
  },
  blogContent: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  blogTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  blogMeta: {
    fontSize: 12,
    color: '#94A3B8',
  },
});

