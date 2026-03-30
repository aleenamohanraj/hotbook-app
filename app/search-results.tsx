import SaveToCollectionModal from '@/components/SaveToCollectionModal';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSaved } from '@/context/SavedContext';
import { useSearch } from '@/context/SearchContext';
import { SearchResult, SearchSummary, searchService } from '@/services/searchService';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    ChevronDown,
    Clock,
    Heart,
    LocateFixed,
    MapPin,
    Share2,
    ShieldCheck,
    Snowflake,
    Star,
    Utensils,
    Waves,
    Wifi,
    X
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

const iconMap: { [key: string]: any } = {
    'fa-clock': Clock,
    'fa-hand-sparkles': ShieldCheck,
    'fa-heart': Heart,
    'fa-utensils': Utensils,
    'wifi': Wifi,
    'pool': Waves,
    'utensils': Utensils,
    'snowflake': Snowflake,
    'verified_user': ShieldCheck,
    'restaurant': Utensils,
    'favorite': Heart,
    'parking': LocateFixed,
    'default': ShieldCheck
};

const getIcon = (iconName: string) => {
    return iconMap[iconName] || iconMap['default'];
};

export default function SearchResultsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const {
        location,
        checkIn,
        checkOut,
        rooms: guestRooms,
        totalAdults,
        totalChildren,
        totalInfants,
        totalRooms: totalRoomsCount
    } = useSearch();
    const { isSavedInAnyCollection } = useSaved();
    const [isPriceModalVisible, setPriceModalVisible] = React.useState(false);
    const [isSortModalVisible, setSortModalVisible] = React.useState(false);
    const [selectedSort, setSelectedSort] = React.useState('Best Match');
    const [isSaveModalVisible, setSaveModalVisible] = React.useState(false);
    const [selectedHotelId, setSelectedHotelId] = useState<string | number | null>(null);
    const [results, setResults] = useState<SearchResult[]>([]);
    const [summary, setSummary] = useState<SearchSummary | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const handleHeartPress = (hotelId: string | number) => {
        setSelectedHotelId(hotelId);
        setSaveModalVisible(true);
    };

    const params = useLocalSearchParams();

    useEffect(() => {
        handleSearch();
    }, [JSON.stringify(params)]);

    const sortOptions = [
        'Best Match',
        'Lowest Price',
        'Highest Price',
        'Top Guest Rating'
    ];

    const sortResults = (data: SearchResult[], option: string) => {
        const sorted = [...data];
        switch (option) {
            case 'Lowest Price':
                sorted.sort((a, b) => a.price.amount - b.price.amount);
                break;
            case 'Highest Price':
                sorted.sort((a, b) => b.price.amount - a.price.amount);
                break;
            case 'Stars (5 To 0)':
                sorted.sort((a, b) => b.rating - a.rating);
                break;
            case 'Top Guest Rating':
                sorted.sort((a, b) => b.total_reviews - a.total_reviews);
                break;
            case 'Offer':
                sorted.sort((a, b) => {
                    const aDiscount = a.price.discount_text ? 1 : 0;
                    const bDiscount = b.price.discount_text ? 1 : 0;
                    return bDiscount - aDiscount;
                });
                break;
            case 'Best Match':
            default:
                break;
        }
        return sorted;
    };

    useEffect(() => {
        if (results.length > 0) {
            setResults(sortResults(results, selectedSort));
        }
    }, [selectedSort]);

    const handleSearch = async () => {
        if (!token) {
            setIsLoading(false);
            return;
        }

        try {
            setIsLoading(true);
            const commonParams = {
                location: params.location?.toString() || location || 'kozhikode',
                check_in: params.check_in?.toString() || checkIn || '2026-03-30',
                check_out: params.check_out?.toString() || checkOut || '2026-03-31',
                adults: totalAdults || 2,
                children: totalChildren || 0,
                infants: totalInfants || 0,
                rooms: totalRoomsCount || 1,
            };

            const isRatingSet = params.rating && parseInt(params.rating.toString()) > 0;
            const isPriceSet = (params.min_price && parseInt(params.min_price.toString()) > 0) ||
                (params.max_price && parseInt(params.max_price.toString()) < 10000);
            const isFacilitiesSet = params.facilities && params.facilities.toString().length > 0;
            const isBedroomsSet = params.bedrooms && params.bedrooms.toString().length > 0;

            const filtersExist = isRatingSet || isPriceSet || isFacilitiesSet || isBedroomsSet;

            if (filtersExist) {
                console.log('Filters detected, calling rooms/availability API');
                const bedroomsMap: { [key: string]: number } = {
                    '1 Bedroom / Studio': 1,
                    '2 Bedrooms': 2,
                    '3 Bedrooms': 3
                };

                const filterParams = {
                    ...commonParams,
                    rating: params.rating ? parseInt(params.rating.toString()) : null,
                    min_price: params.min_price ? parseInt(params.min_price.toString()) : undefined,
                    max_price: params.max_price ? parseInt(params.max_price.toString()) : undefined,
                    facilities: params.facilities ? params.facilities.toString().split(',').filter(f => f.length > 0) : [],
                    bedrooms: params.bedrooms ? (bedroomsMap[params.bedrooms.toString()] || parseInt(params.bedrooms.toString()) || null) : null,
                };
                console.log('Request Params:', JSON.stringify(filterParams, null, 2));
                const response = await searchService.getRoomsAvailability(filterParams, token);
                console.log('API Response Status:', response?.status);
                if (response?.status === 'success' && Array.isArray(response.data)) {
                    const mappedResults: SearchResult[] = response.data.map((room: any) => ({
                        id: room.room_id || room.id || Math.random(),
                        name: room.hotel_name || room.name || 'Blue Ocean',
                        location_area: room.location?.city || '',
                        address_summary: room.location?.summary || '',
                        distance: room.location?.distance || room.distance || '',
                        rating: room.rating?.average || room.rating || 0,
                        total_reviews: room.rating?.count || room.total_reviews || 0,
                        price: {
                            amount: room.pricing?.final_price || room.price?.amount || room.price || 0,
                            original: room.pricing?.original_price || room.price?.original || room.price || 0,
                            currency: room.pricing?.currency || room.price?.currency || 'INR',
                            discount_text: room.pricing?.discount_percentage || room.price?.discount_text || '',
                        },
                        image: room.images?.[0] || room.image || room.photos?.[0] || 'https://via.placeholder.com/400',
                        highlights: Array.isArray(room.highlights) ? room.highlights : [],
                        amenities: [],
                        features: [],
                    }));
                    console.log(`Mapped ${mappedResults.length} filtered results`);
                    setResults(sortResults(mappedResults, selectedSort));
                    if (response.search_summary) {
                        setSummary({
                            location: response.search_summary.location || '',
                            stay_dates: response.search_summary.dates || '',
                            duration: '', // Duration not in availability summary
                            total_guests: response.search_summary.guests || '',
                            guest_details: {
                                adults: totalAdults || 0,
                                children: totalChildren || 0,
                                infants: totalInfants || 0,
                                rooms: totalRoomsCount || 0
                            }
                        });
                    }
                }
            } else {
                const response = await searchService.searchHotels(commonParams, token);
                if (response.status === 'success' && response.results?.data) {
                    const mappedResults: SearchResult[] = response.results.data.map((hotel: any) => ({
                        id: hotel.id,
                        name: hotel.name,
                        location_area: hotel.location_area || '',
                        address_summary: hotel.address_summary || '',
                        distance: hotel.distance || '',
                        rating: hotel.rating || 0,
                        total_reviews: hotel.total_reviews || 0,
                        price: typeof hotel.price === 'object' ? hotel.price : {
                            amount: hotel.price || 0,
                            original: hotel.original_price || hotel.price || 0,
                            currency: 'INR',
                            discount_text: hotel.discount_text || '',
                        },
                        image: hotel.image || (Array.isArray(hotel.images) ? hotel.images[0] : 'https://via.placeholder.com/400'),
                        highlights: hotel.highlights || [],
                        amenities: hotel.amenities || [],
                        features: hotel.features || [],
                    }));
                    console.log(`Mapped ${mappedResults.length} standard results`);
                    setResults(sortResults(mappedResults, selectedSort));
                    if (response.summary) setSummary(response.summary);
                }
            }
        } catch (error: any) {
            if (error?.status !== 401) {
                console.error('Search failed:', error);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const renderResult = ({ item }: { item: SearchResult }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => router.push({ pathname: '/hotel-details', params: { id: item.id } })}
        >
            {/* Image Section */}
            <View style={styles.imageWrapper}>
                <Image source={{ uri: item.image }} style={styles.hotelImage} />
                <View style={styles.imageOverlay}>
                    <TouchableOpacity style={styles.iconBtn}>
                        <Share2 size={16} color="#fff" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.iconBtn}
                        onPress={() => handleHeartPress(item.id)}
                    >
                        <Heart
                            size={16}
                            color={isSavedInAnyCollection(item.id.toString()) ? "#EF4444" : "#fff"}
                            fill={isSavedInAnyCollection(item.id.toString()) ? "#EF4444" : "transparent"}
                        />
                    </TouchableOpacity>
                </View>
                <View style={styles.pagingDots}>
                    <View style={[styles.dot, styles.dotActive]} />
                    <View style={styles.dot} />
                    <View style={styles.dot} />
                    <View style={styles.dot} />
                </View>
            </View>

            {/* Content Section */}
            <View style={styles.cardContent}>
                <View style={styles.cardHeader}>
                    <Text style={styles.hotelName}>{item.name}</Text>
                    <View style={styles.ratingBadge}>
                        <Star size={10} color="#F59E0B" fill="#F59E0B" />
                        <Text style={styles.ratingText}>{item.rating}</Text>
                    </View>
                </View>

                <View style={styles.locationRow}>
                    <MapPin size={14} color={Colors.primary} />
                    <Text style={styles.locationText} numberOfLines={1}>{item.address_summary}</Text>
                </View>

                <View style={styles.priceRow}>
                    <Text style={styles.priceText}>₹{item.price.amount}</Text>
                </View>

                <View style={styles.badgeScroll}>
                    {item.highlights.slice(0, 4).map((h, i) => {
                        const Icon = getIcon(h.icon);
                        return (
                            <View key={i} style={[styles.badge, { backgroundColor: '#F5F3FF' }]}>
                                <Icon size={12} color="#8B5CF6" style={{ marginRight: 4 }} />
                                <Text style={[styles.badgeText, { color: "#8B5CF6" }]}>{h.name}</Text>
                            </View>
                        );
                    })}
                </View>


            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBackBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>All Hotels</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Summary Card */}
            <View style={styles.summaryCardWrapper}>
                <View style={styles.summaryCard}>
                    <View style={styles.summaryLeft}>
                        <Text style={styles.summaryCity}>{summary?.location || location || 'Location'}</Text>
                        <Text style={styles.summaryDates}>
                            {summary ? `${summary.stay_dates} · ${summary.total_guests}` : `${checkIn ? new Date(checkIn).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : '30 Mar'} - ${checkOut ? new Date(checkOut).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : '31 Mar'} · ${totalAdults} Guests`}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Filter Row */}
            <View style={styles.filterRow}>
                <View style={styles.filterTrack}>
                    {['Filter', 'Sort'].map((f) => (
                        <TouchableOpacity
                            key={f}
                            style={styles.filterBtn}
                            onPress={() => {
                                if (f === 'Filter') router.push('/filter');
                                if (f === 'Sort') setSortModalVisible(true);
                            }}
                        >
                            <Text style={styles.filterBtnText}>{f}</Text>
                            <ChevronDown size={16} color="#64748B" />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {isLoading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={results}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderResult}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <View style={{ padding: 40, alignItems: 'center' }}>
                            <Text style={{ color: '#94A3B8' }}>No hotels found matching your search.</Text>
                        </View>
                    }
                />
            )}

            {/* Price Filter Modal */}
            <Modal
                visible={isPriceModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setPriceModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View style={{ width: 32 }} />
                            <Text style={styles.modalTitle}>Price</Text>
                            <TouchableOpacity onPress={() => setPriceModalVisible(false)} style={styles.closeBtn}>
                                <X size={20} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.priceSection}>
                            <Text style={styles.priceRangeText}>$ 0 - $ 10,200</Text>
                            <View style={styles.sliderContainer}>
                                <View style={styles.sliderTrack} />
                                <View style={styles.sliderActiveTrack} />
                                <View style={[styles.sliderHandle, { left: '5%' }]} />
                                <View style={[styles.sliderHandle, { left: '45%' }]} />
                            </View>
                        </View>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity style={styles.modalClearBtn} onPress={() => setPriceModalVisible(false)}>
                                <Text style={styles.modalClearBtnText}>Clear</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.modalApplyBtn} onPress={() => setPriceModalVisible(false)}>
                                <LinearGradient
                                    colors={[Colors.primary, '#FB7185']}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                    style={styles.modalApplyGradient}
                                >
                                    <Text style={styles.modalApplyBtnText}>See All 123 Properties</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Sort Filter Modal */}
            <Modal
                visible={isSortModalVisible}
                transparent
                animationType="slide"
                onRequestClose={() => setSortModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <View style={{ width: 32 }} />
                            <Text style={styles.modalTitle}>Sort</Text>
                            <TouchableOpacity onPress={() => setSortModalVisible(false)} style={styles.closeBtn}>
                                <X size={20} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.sortList}>
                            {sortOptions.map((option) => (
                                <TouchableOpacity
                                    key={option}
                                    style={[
                                        styles.sortOption,
                                        selectedSort === option && styles.sortOptionActive
                                    ]}
                                    onPress={() => {
                                        setSelectedSort(option);
                                        setSortModalVisible(false);
                                    }}
                                >
                                    <Text style={[
                                        styles.sortOptionText,
                                        selectedSort === option && styles.sortOptionTextActive
                                    ]}>
                                        {option}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <View style={{ height: 20 }} />
                    </View>
                </View>
            </Modal>
            <SaveToCollectionModal
                isVisible={isSaveModalVisible}
                onClose={() => setSaveModalVisible(false)}
                hotelId={selectedHotelId || ''}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    headerBackBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0D1B34',
    },
    summaryCardWrapper: {
        paddingHorizontal: 20,
        marginVertical: 10,
    },
    summaryCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    editBtn: {
        marginLeft: 10,
    },
    summaryLeft: {
        flex: 1,
    },
    summaryCity: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
    },
    summaryDates: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 4,
        fontWeight: '500',
    },
    editIconBox: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    filterRow: {
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    filterTrack: {
        flexDirection: 'row',
        gap: 10,
    },
    filterBtn: {
        flex: 1,
        height: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        borderRadius: 12,
    },
    filterBtnText: {
        fontSize: 14,
        color: '#64748B',
        marginRight: 6,
        fontWeight: '500',
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 24,
        marginBottom: 20,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    imageWrapper: {
        position: 'relative',
        height: 200,
    },
    hotelImage: {
        width: '100%',
        height: '100%',
    },
    imageOverlay: {
        position: 'absolute',
        top: 15,
        right: 15,
        flexDirection: 'row',
        gap: 8,
    },
    iconBtn: {
        width: 30,
        height: 30,
        borderRadius: 15,
        backgroundColor: 'rgba(0,0,0,0.3)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    pagingDots: {
        position: 'absolute',
        bottom: 12,
        alignSelf: 'center',
        flexDirection: 'row',
        gap: 6,
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    dotActive: {
        backgroundColor: Colors.primary,
    },
    cardContent: {
        padding: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    hotelName: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        gap: 4,
    },
    ratingText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#F59E0B',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    locationText: {
        fontSize: 12,
        color: '#64748B',
        marginLeft: 6,
        flex: 1,
        fontWeight: '500',
    },
    distanceText: {
        fontSize: 12,
        color: Colors.primary,
        fontWeight: '700',
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        backgroundColor: '#FEF2F2',
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    priceText: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
    },
    originalPrice: {
        fontSize: 12,
        color: '#94A3B8',
        textDecorationLine: 'line-through',
        marginLeft: 8,
    },
    discountText: {
        fontSize: 12,
        color: '#22C55E',
        fontWeight: '700',
        marginLeft: 8,
    },
    badgeScroll: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 15,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
    },
    offerBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF1F2',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    offerIconBox: {
        marginRight: 10,
    },
    offerIcon: {
        width: 24,
        height: 24,
    },
    offerText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0D1B34',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingBottom: 40,
        paddingHorizontal: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0D1B34',
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    priceSection: {
        paddingVertical: 30,
    },
    priceRangeText: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 20,
    },
    sliderContainer: {
        height: 40,
        justifyContent: 'center',
        position: 'relative',
    },
    sliderTrack: {
        height: 4,
        backgroundColor: '#F1F5F9',
        borderRadius: 2,
    },
    sliderActiveTrack: {
        position: 'absolute',
        height: 4,
        backgroundColor: Colors.primary,
        left: '5%',
        right: '55%',
        borderRadius: 2,
    },
    sliderHandle: {
        position: 'absolute',
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: Colors.primary,
        top: 8,
        marginLeft: -12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    modalFooter: {
        flexDirection: 'row',
        gap: 15,
    },
    modalClearBtn: {
        flex: 1,
        height: 56,
        borderRadius: 28,
        borderWidth: 1,
        borderColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalClearBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.primary,
    },
    modalApplyBtn: {
        flex: 2,
        height: 56,
        borderRadius: 28,
        overflow: 'hidden',
    },
    modalApplyGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalApplyBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#fff',
    },
    sortList: {
        marginTop: 10,
        gap: 12,
    },
    sortOption: {
        height: 60,
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingHorizontal: 20,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    sortOptionActive: {
        borderColor: Colors.primary,
        backgroundColor: '#FFF1F2',
    },
    sortOptionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0D1B34',
    },
    sortOptionTextActive: {
        color: Colors.primary,
    },
});
