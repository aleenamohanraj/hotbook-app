import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSearch } from '@/context/SearchContext';
import { homeService, PropertyDetails } from '@/services/homeService';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Clock, Coffee, ConciergeBell, Edit2, Headphones, Heart, LucideIcon, MapPin, Plane, Share2, Shield, Star, Thermometer, Trophy, Tv, Utensils, WashingMachine, Waves, Wifi, Zap } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

const HOTEL_DATA = {
    id: '1',
    name: 'Hotel Highland',
    address: 'Brookfeild, Banglore',
    location: 'Brookfeild, Banglore',
    rating: 9.5,
    stars: '4.5/5',
    reviewsCount: 133,
    ratingsCount: 848,
    price: 899,
    originalPrice: 1000,
    discount: '20% Off',
    photos: [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1590490359683-658d3d23f972?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
    ],
    checkInTime: '1 PM',
    checkOutTime: '11 AM',
    reviews: [
        { id: '1', user: 'Amurtha', country: 'India', comment: 'Great Value For Money With Spacious And Clean Rooms' },
        { id: '2', user: 'John Ebra', country: 'USA', comment: 'Great Value For Money With Spacious And Clean Rooms' },
    ],
    policies: [
        'Check-In : 1 PM Check-Out : 11 AM',
        'Primary Guest Should Be Atleast 18 Years Of Age',
        'Pasport, Aadhaar, Driving License And Govt. ID Are Accepted As ID Proofs',
        'Pets Are Not Allowed'
    ],
    highlights: [
        { id: '1', title: 'Complimentary Breakfast', subtitle: 'Fresh And Diverse Menu', icon: Coffee },
        { id: '2', title: 'Airport Shuttle', subtitle: 'Pickup And Drop Services', icon: Plane },
        { id: '3', title: '24/7 Front Desk Support', subtitle: 'Seamless Check-In And Assistance', icon: Headphones },
    ],
    topAmenities: [
        { id: '1', name: 'Room Services', icon: ConciergeBell },
        { id: '2', name: 'Power Backup', icon: Zap },
        { id: '3', name: 'Air Condition', icon: Thermometer },
        { id: '4', name: 'Housekeeping', icon: WashingMachine },
    ]
};

const SUGGESTIONS = [
    {
        id: '4',
        name: 'Hotel Highland',
        rating: 5,
        price: 899,
        originalPrice: 1000,
        discount: '20% Off',
        location: 'Westhills',
        distance: '10km Away',
        image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=400&q=80'
    },
    {
        id: '5',
        name: 'Hotel Highland',
        rating: 5,
        price: 899,
        originalPrice: 1000,
        discount: '20% Off',
        location: 'Westhills',
        distance: '10km Away',
        image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=400&q=80'
    }
];

export default function HotelDetailsScreen() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const { token } = useAuth();
    const { checkIn, checkOut, totalAdults, totalChildren, totalInfants } = useSearch();
    const [activeImage, setActiveImage] = useState(0);
    const [property, setProperty] = useState<PropertyDetails | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showAllHighlights, setShowAllHighlights] = useState(false);
    const [showAllAmenities, setShowAllAmenities] = useState(false);
    const [showAllPolicies, setShowAllPolicies] = useState(false);

    const iconMap: { [key: string]: LucideIcon } = {
        'fa-clock': Clock,
        'fa-hand-sparkles': Shield,
        'fa-heart': Heart,
        'fa-utensils': Utensils,
        'fa-concierge-bell': ConciergeBell,
        'fa-shuttle-van': Plane,
        'fa-parking': MapPin,
        'fa-video': Shield,
        'fa-fire-extinguisher': Shield,
        'wifi': Wifi,
        'pool': Waves,
        'utensils': Utensils,
        'snowflake': Thermometer,
        'dumbbell': Zap,
        'spa': Heart,
        'tv': Tv,
        'wine-glass': Coffee,
        'elevator': ArrowLeft,
        'car': MapPin,
        'coffee': Coffee,
        'zap': Zap,
        'shield-check': Shield,
        'washing-machine': WashingMachine,
        'air-condition': Thermometer,
        'power-backup': Zap,
        'breakfast': Coffee,
        'housekeeping': WashingMachine,
        'clock': Clock,
        'plane': Plane,
        'headphones': Headphones,
        'room-service': ConciergeBell,
        'ac': Thermometer,
        'gym': Zap,
        'parking': MapPin,
    };

    const getIcon = (name: string) => iconMap[name] || Zap;

    useEffect(() => {
        if (id) {
            fetchPropertyDetails();
        }
    }, [id]);

    const fetchPropertyDetails = async () => {
        try {
            setIsLoading(true);
            const response = await homeService.getPropertyDetails(id as string, token);
            if (response.status === 'success') {
                setProperty(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch property details:', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!property) {
        return (
            <View style={styles.errorContainer}>
                <Text>Property not found.</Text>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <Text style={{ color: '#fff' }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.topHeader}>
                <TouchableOpacity onPress={() => router.back()} style={styles.circularBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <View style={styles.headerRightGroup}>
                    <TouchableOpacity style={styles.circularBtn}>
                        <Share2 size={20} color="#000" />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
                {/* Image Carousel with Rounded Corners */}
                <View style={styles.imageWrapper}>
                    <View style={styles.imageContainer}>
                        <ScrollView
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onScroll={(e) => {
                                const x = e.nativeEvent.contentOffset.x;
                                setActiveImage(Math.round(x / width));
                            }}
                            scrollEventThrottle={16}
                        >
                            {property.images.map((photo: string, index: number) => (
                                <Image key={index} source={{ uri: photo }} style={styles.hotelImage} />
                            ))}
                        </ScrollView>

                        {/* Rating Badge Overlay */}
                        <View style={styles.ratingOverlay}>
                            <Star size={12} color="#F59E0B" fill="#F59E0B" />
                            <Text style={styles.ratingOverlayText}>{property.rating.average}/5</Text>
                        </View>

                        <View style={styles.indicatorContainer}>
                            <View style={styles.dotContainer}>
                                {property.images.map((_: string, index: number) => (
                                    <View
                                        key={index}
                                        style={[styles.indicator, activeImage === index && styles.activeIndicator]}
                                    />
                                ))}
                            </View>
                        </View>
                    </View>
                </View>

                {/* Content Section */}
                <View style={styles.content}>
                    {/* Certified & Title */}
                    <View style={styles.mainInfo}>
                        <View style={styles.certifiedPill}>
                            <View style={styles.certifiedIconLarge}>
                                <View style={styles.blueSeal}>
                                    <Image
                                        source={{ uri: 'https://cdn-icons-png.flaticon.com/512/11104/11104192.png' }}
                                        style={styles.certIconInner}
                                    />
                                </View>
                            </View>
                            <Text style={styles.certifiedPillText}>Hotbook Certified</Text>
                        </View>


                        <Text style={styles.hotelTitle}>{property.property_name}</Text>

                        <View style={styles.detailRow}>
                            <View style={styles.miniIconBox}>
                                <Trophy size={14} color="#F59E0B" />
                            </View>
                            <Text style={styles.detailText}>{property.rating.average} ({property.rating.count} Reviews) • {property.rating.star_label}</Text>
                        </View>

                        <View style={styles.detailRow}>
                            <View style={styles.miniIconBox}>
                                <MapPin size={14} color={Colors.primary} />
                            </View>
                            <Text style={styles.detailText}>{property.location.address}</Text>
                        </View>

                        {/* Amenity Icon Group */}
                        <View style={styles.amenityIconRow}>
                            {property.amanities.slice(0, 4).map((a: { icon: string }, i: number) => {
                                const Icon = getIcon(a.icon);
                                return <Icon key={i} size={22} color="#ED3F5E" />;
                            })}
                        </View>

                        {/* Tag Chips */}
                        <View style={styles.tagChipsRow}>
                            {property.highlights.slice(0, 4).map((h: { name: string; icon: string }, i: number) => {
                                const Icon = getIcon(h.icon);
                                return (
                                    <View key={i} style={[styles.chip, { backgroundColor: '#E0F2FE' }]}>
                                        <Icon size={12} color="#06B6D4" />
                                        <Text style={[styles.chipText, { color: '#06B6D4' }]}>{h.name}</Text>
                                    </View>
                                );
                            })}
                        </View>
                    </View>

                    {/* Booking Card */}
                    <View style={styles.bookingCard}>
                        <View style={styles.bookingInfoSide}>
                            <Text style={styles.bookDateText}>
                                {checkIn && checkOut
                                    ? `${new Date(checkIn).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })} - ${new Date(checkOut).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}`
                                    : 'Select Dates'}
                            </Text>
                            <View style={styles.bookDivider} />
                            <Text style={styles.bookGuestText}>{totalAdults + totalChildren + totalInfants} Guests</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.editBtn}
                            onPress={() => router.push({ pathname: '/select-dates', params: { from: 'hotel-details' } })}
                        >
                            <Edit2 size={18} color={Colors.primary} />
                        </TouchableOpacity>
                    </View>

                    {/* Key Highlights */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Key Highlights</Text>
                        {property.highlights.slice(0, showAllHighlights ? undefined : 4).map((h: { icon: string; name: string }, i: number) => {
                            const Icon = getIcon(h.icon);
                            return (
                                <View key={i} style={styles.highlightCard}>
                                    <View style={styles.hIconBox}>
                                        <Icon size={24} color={Colors.primary} />
                                    </View>
                                    <View style={styles.hContent}>
                                        <Text style={styles.hTitle}>{h.name}</Text>
                                        <Text style={styles.hSub}>Official hotel highlight</Text>
                                    </View>
                                </View>
                            );
                        })}
                        {property.highlights.length > 4 && (
                            <TouchableOpacity onPress={() => setShowAllHighlights(!showAllHighlights)}>
                                <Text style={styles.seeLink}>{showAllHighlights ? 'See Less' : 'See More'}</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Top Amenities */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Top Amenities</Text>
                        <View style={styles.amenityGrid}>
                            {property.amanities.slice(0, showAllAmenities ? undefined : 4).map((a: { icon: string; name: string }, i: number) => {
                                const Icon = getIcon(a.icon);
                                return (
                                    <View key={i} style={styles.amenityPill}>
                                        <Icon size={16} color="#64748B" />
                                        <Text style={styles.amenityPillText}>{a.name}</Text>
                                    </View>
                                );
                            })}
                        </View>
                        {property.amanities.length > 4 && (
                            <TouchableOpacity onPress={() => setShowAllAmenities(!showAllAmenities)} style={{ marginTop: 15 }}>
                                <Text style={styles.seeLink}>{showAllAmenities ? 'See Less' : 'See More'}</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Reviews Summary Section */}
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Guest Reviews</Text>
                        <View style={styles.ratingSumRow}>
                            <View style={styles.ratingBox}>
                                <Text style={styles.ratingMainText}>{property.review_rating.score}</Text>
                            </View>
                            <View style={styles.ratingInfoCol}>
                                <Text style={styles.ratingStatus}>{property.rating.star_label}</Text>
                                <Text style={styles.ratingCount}>{property.review_rating.total_reviews} Reviews</Text>
                            </View>
                        </View>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reviewScroll}>
                            {property.review_rating.items.map((rev: { user_name: string; date: string; comment: string }, i: number) => (
                                <View key={i} style={styles.reviewMiniCard}>
                                    <Text style={styles.reviewUser}>{rev.user_name} | <Text style={{ color: '#94A3B8' }}>{rev.date}</Text></Text>
                                    <Text style={styles.reviewText} numberOfLines={2}>{rev.comment}</Text>
                                </View>
                            ))}
                        </ScrollView>
                        <TouchableOpacity>
                            <Text style={styles.seeLink}>See All Reviews</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Location Section */}
                <View style={styles.cardSection}>
                    <Text style={styles.cardHeader}>Location</Text>
                    <View style={styles.locRow}>
                        <Image
                            source={{ uri: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=200&q=80' }}
                            style={styles.mapIcon}
                        />
                        <View style={styles.locDetails}>
                            <Text style={styles.fullAddress}>{property.location.address}</Text>
                            <TouchableOpacity onPress={() => {/* Map link could go here */ }}>
                                <Text style={styles.seeLink}>See Map</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* Rules Section */}
                <View style={styles.cardSection}>
                    <Text style={styles.cardHeader}>Hotel Rules And Policies</Text>
                    {property.policies.slice(0, showAllPolicies ? undefined : 3).map((policy: string, idx: number) => (
                        <View key={idx} style={styles.policyRow}>
                            <View style={styles.policyDot} />
                            <Text style={styles.policyText}>{policy}</Text>
                        </View>
                    ))}
                    {property.policies.length > 3 && (
                        <TouchableOpacity onPress={() => setShowAllPolicies(!showAllPolicies)} style={{ marginTop: 5 }}>
                            <Text style={styles.seeLink}>{showAllPolicies ? 'See Less' : 'See More'}</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Suggestions Section */}
                <View style={styles.suggestSection}>
                    <Text style={styles.cardHeader}>Properties You May Like</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestScroll}>
                        {property.properties_you_may_like.map((hotel: any, i: number) => (
                            <TouchableOpacity key={i} style={styles.suggestCard} onPress={() => router.push({ pathname: '/hotel-details', params: { id: hotel.id } })}>
                                <View style={styles.suggestImageWrapper}>
                                    <Image source={{ uri: hotel.image }} style={styles.suggestImage} />
                                    <TouchableOpacity style={styles.suggestFav}>
                                        <Heart size={14} color="#fff" />
                                    </TouchableOpacity>
                                </View>
                                <View style={styles.suggestContent}>
                                    <Text style={styles.suggestName}>{hotel.name}</Text>
                                    <View style={styles.suggestRating}>
                                        {[1, 2, 3, 4, 5].map((s: number) => (
                                            <Star key={s} size={10} color={s <= hotel.rating ? '#F59E0B' : '#E2E8F0'} fill={s <= hotel.rating ? '#F59E0B' : 'transparent'} />
                                        ))}
                                    </View>
                                    <View style={styles.suggestPriceRow}>
                                        <Text style={styles.suggestPrice}>₹{hotel.price.amount}</Text>
                                        <Text style={styles.suggestOriginal}>₹{hotel.price.original}</Text>
                                        <Text style={styles.suggestDiscount}>{Math.round(((hotel.price.original - parseFloat(hotel.price.amount)) / hotel.price.original) * 100)}% Off</Text>
                                    </View>
                                    <View style={styles.suggestMeta}>
                                        <Text style={styles.suggestLoc}><MapPin size={10} color="#94A3B8" /> {hotel.location}</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </ScrollView>

            {/* Footer Select Rooms Button */}
            <SafeAreaView style={styles.footer}>
                <TouchableOpacity
                    style={styles.selectRoomsBtn}
                    onPress={() => router.push({ pathname: '/select-hotel-room', params: { id } })}
                >
                    <LinearGradient
                        colors={[Colors.primary, '#E11D48']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.gradientBtn}
                    >
                        <Text style={styles.selectBtnText}>Select Rooms</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </SafeAreaView>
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAF7F2',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAF7F2',
        padding: 20,
    },
    backBtn: {
        marginTop: 20,
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    headerRightGroup: {
        flexDirection: 'row',
        gap: 12,
    },
    imageWrapper: {
        paddingHorizontal: 20,
        backgroundColor: '#FAF7F2',
    },
    imageContainer: {
        height: 300,
        width: '100%',
        borderRadius: 32,
        overflow: 'hidden',
        position: 'relative',
    },
    hotelImage: {
        width: width - 40,
        height: 300,
        borderRadius: 32,
    },
    ratingOverlay: {
        position: 'absolute',
        bottom: 25,
        left: 20,
        backgroundColor: '#fff',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 4,
    },
    ratingOverlayText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0D1B34',
    },
    indicatorContainer: {
        position: 'absolute',
        bottom: 20,
        width: '100%',
        alignItems: 'center',
    },
    dotContainer: {
        flexDirection: 'row',
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 15,
        gap: 6,
    },
    indicator: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#D1D5DB',
    },
    activeIndicator: {
        backgroundColor: Colors.primary,
        width: 6,
    },
    content: {
        paddingHorizontal: 20,
        marginTop: 15,
    },
    certifiedPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF1F2',
        paddingRight: 15,
        borderRadius: 20,
        alignSelf: 'flex-start',
        marginBottom: 12,
    },
    certifiedIconLarge: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    blueSeal: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
    },
    certIconInner: {
        width: 14,
        height: 14,
        tintColor: '#fff',
    },
    certifiedPillText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
        marginLeft: 10,
    },
    mainInfo: {
        marginBottom: 20,
    },
    hotelTitle: {
        fontSize: 26,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 15,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    miniIconBox: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    detailText: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    amenityIconRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        marginBottom: 20,
    },
    tagChipsRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 8,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        gap: 4,
    },
    chipText: {
        fontSize: 11,
        fontWeight: '700',
    },
    savingsBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        padding: 12,
        borderRadius: 12,
        marginTop: 20,
    },
    lastHourBox: {
        backgroundColor: '#FDE047',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
        marginRight: 12,
    },
    lastHourText: {
        fontSize: 10,
        fontWeight: '900',
        color: '#000',
    },
    savingsText: {
        flex: 1,
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
    },
    bookingCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 18,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    bookingInfoSide: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bookDateText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
    },
    bookDivider: {
        width: 1,
        height: 20,
        backgroundColor: '#F1F5F9',
        marginHorizontal: 15,
    },
    bookGuestText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
    },
    editBtn: {
        padding: 4,
    },
    sectionContainer: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 20,
    },
    highlightCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 12,
    },
    hIconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    hContent: {
        flex: 1,
    },
    hTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 2,
    },
    hSub: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    amenityGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    amenityPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 15,
        paddingVertical: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        width: '48%',
        gap: 8,
    },
    amenityPillText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
    },
    seeAllAmenities: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
        marginTop: 15,
    },
    ratingSumRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    ratingBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    ratingMainText: {
        fontSize: 18,
        fontWeight: '800',
        color: Colors.primary,
    },
    ratingInfoCol: {
        flex: 1,
    },
    ratingStatus: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
    },
    ratingCount: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2,
    },
    reviewScroll: {
        marginHorizontal: -10,
        marginBottom: 15,
    },
    reviewMiniCard: {
        backgroundColor: '#fff',
        width: width * 0.7,
        borderRadius: 16,
        padding: 16,
        marginHorizontal: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    reviewUser: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 8,
    },
    reviewText: {
        fontSize: 12,
        color: '#64748B',
        lineHeight: 18,
    },
    seeLink: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
        marginTop: 5,
    },
    cardSection: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 24,
        marginBottom: 20,
        marginHorizontal: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    cardHeader: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 20,
    },
    locRow: {
        flexDirection: 'row',
    },
    mapIcon: {
        width: 80,
        height: 80,
        borderRadius: 16,
        marginRight: 15,
    },
    locDetails: {
        flex: 1,
        justifyContent: 'space-between',
    },
    fullAddress: {
        fontSize: 14,
        color: '#0D1B34',
        lineHeight: 20,
        fontWeight: '600',
        marginBottom: 5,
    },
    policyRow: {
        flexDirection: 'row',
        marginBottom: 15,
    },
    policyDot: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#FFF1F2',
        borderWidth: 4,
        borderColor: Colors.primary,
        marginTop: 3,
        marginRight: 12,
    },
    policyText: {
        flex: 1,
        fontSize: 13,
        color: '#0D1B34',
        lineHeight: 20,
        fontWeight: '600',
    },
    suggestSection: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    suggestScroll: {
        marginHorizontal: -20,
        paddingHorizontal: 20,
    },
    suggestCard: {
        width: width * 0.5,
        backgroundColor: '#fff',
        borderRadius: 20,
        marginRight: 15,
        padding: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    suggestImageWrapper: {
        position: 'relative',
    },
    suggestImage: {
        width: '100%',
        height: 120,
        borderRadius: 15,
    },
    suggestFav: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    suggestContent: {
        marginTop: 10,
    },
    suggestName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D1B34',
    },
    suggestRating: {
        flexDirection: 'row',
        gap: 2,
        marginVertical: 4,
    },
    suggestPriceRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    suggestPrice: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0D1B34',
    },
    suggestOriginal: {
        fontSize: 10,
        color: '#94A3B8',
        textDecorationLine: 'line-through',
        marginLeft: 4,
    },
    suggestDiscount: {
        fontSize: 10,
        color: Colors.primary,
        fontWeight: '700',
        marginLeft: 4,
    },
    suggestMeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    suggestLoc: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '500',
    },
    suggestDist: {
        fontSize: 10,
        color: Colors.primary,
        fontWeight: '600',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: '#fff',
        paddingHorizontal: 24,
        paddingVertical: 15,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    selectRoomsBtn: {
        width: '100%',
    },
    gradientBtn: {
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 8,
    },
    selectBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
