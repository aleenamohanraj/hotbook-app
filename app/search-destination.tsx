import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSearch } from '@/context/SearchContext';
import { RecommendationHotel, SearchHistoryItem, SearchMetaData, searchService } from '@/services/searchService';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Clock,
    Heart,
    MapPin,
    Navigation,
    Search,
    Star,
    X
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

const iconMap: { [key: string]: any } = {
    'history': Clock,
    'location': MapPin,
    'default': Search
};

const getHistoryIcon = (iconName: string) => {
    return iconMap[iconName] || iconMap['default'];
};

export default function SearchDestinationScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { setLocation, location: contextLocation } = useSearch();
    const [metaData, setMetaData] = useState<SearchMetaData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(contextLocation || '');
    const [isLocating, setIsLocating] = useState(false);

    useEffect(() => {
        const init = async () => {
            let lat = 11.19; // Default fallback (Kozhikode)
            let lng = 75.70;
            try {
                const { status } = await Location.getForegroundPermissionsAsync();
                if (status === 'granted') {
                    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
                    lat = loc.coords.latitude;
                    lng = loc.coords.longitude;
                }
            } catch (e) {
                console.warn("Location check failed on search mount, using defaults", e);
            }
            fetchMetaData(lat, lng);
        };
        init();
    }, []);

    const fetchMetaData = async (latitude?: number, longitude?: number) => {
        try {
            setIsLoading(true);
            const response = await searchService.getSearchMetaData(token, latitude, longitude);
            if (response.status === 'success') {
                setMetaData(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch search meta data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleNext = () => {
        if (searchQuery) {
            setLocation(searchQuery);
            router.back();
        }
    };

    const handleUseCurrentLocation = async () => {
        try {
            setIsLocating(true);
            const { status } = await Location.requestForegroundPermissionsAsync();

            if (status !== 'granted') {
                Alert.alert('Permission Denied', 'Hotbook needs location access to find nearby hotels.');
                return;
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });

            const { latitude, longitude } = location.coords;

            // Reverse geocode to get city name
            const reverseGeocode = await Location.reverseGeocodeAsync({
                latitude,
                longitude
            });

            if (reverseGeocode.length > 0) {
                const address = reverseGeocode[0];
                const cityName = address.city || address.subregion || address.district || address.region || address.name || 'Current Location';
                setSearchQuery(cityName);
            } else {
                setSearchQuery(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
            }
        } catch (error) {
            console.error('Location error:', error);
            Alert.alert('Location Error', 'Could not determine your location. Please check your GPS settings.');
        } finally {
            setIsLocating(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Search destination</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <View style={styles.contentWrapper}>
                    {/* Search Bar */}
                    <View style={styles.searchContainer}>
                        <View style={styles.searchBar}>
                            <Search size={22} color={Colors.primary} style={styles.searchIcon} />
                            <TextInput
                                placeholder="Where are you going?"
                                style={styles.input}
                                placeholderTextColor="#94A3B8"
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                autoFocus
                            />
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery('')}>
                                    <X size={18} color="#94A3B8" />
                                </TouchableOpacity>
                            )}
                        </View>

                        <TouchableOpacity
                            style={[styles.locationBtn, isLocating && { opacity: 0.7 }]}
                            onPress={handleUseCurrentLocation}
                            disabled={isLocating}
                        >
                            <View style={styles.locIconCircle}>
                                {isLocating ? (
                                    <ActivityIndicator size="small" color={Colors.primary} />
                                ) : (
                                    <Navigation size={18} color={Colors.primary} fill={Colors.primary} />
                                )}
                            </View>
                            <Text style={styles.locationText}>
                                {isLocating ? 'Finding you...' : 'Current Location'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Popular Chips */}
                    <View style={styles.popularSection}>
                        <Text style={styles.sectionLabel}>Popular Destinations</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsScroll}>
                            {['Kozhikode', 'Wayanad', 'Munnar', 'Kochi', 'Varkala'].map(city => (
                                <TouchableOpacity
                                    key={city}
                                    style={styles.chip}
                                    onPress={() => setSearchQuery(city)}
                                >
                                    <Text style={styles.chipText}>{city}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </View>

                {isLoading ? (
                    <View style={{ padding: 40, alignItems: 'center' }}>
                        <ActivityIndicator size="large" color={Colors.primary} />
                    </View>
                ) : (
                    <>
                        {/* History Section */}
                        {metaData?.history && metaData.history.length > 0 && (
                            <View style={styles.historySection}>
                                <Text style={styles.sectionTitle}>History</Text>
                                <View style={styles.historyList}>
                                    {metaData.history.map((item: SearchHistoryItem, idx: number) => {
                                        const Icon = getHistoryIcon(item.icon);
                                        return (
                                            <TouchableOpacity
                                                key={item.id}
                                                style={[styles.historyItem, idx === metaData.history.length - 1 && { borderBottomWidth: 0 }]}
                                                onPress={() => setSearchQuery(item.name)}
                                            >
                                                <Icon size={18} color="#0D1B34" />
                                                <Text style={styles.historyText} numberOfLines={1}>{item.name}</Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            </View>
                        )}

                        {/* Recent Hotels Section - Only show if data exists */}
                        {metaData?.recent_hotels && metaData.recent_hotels.length > 0 && (
                            <View style={styles.recentSection}>
                                <Text style={styles.sectionTitle}>Recent Hotels</Text>
                                {metaData.recent_hotels.map((hotel: any) => (
                                    <TouchableOpacity key={hotel.id} style={styles.hotelRowCard}>
                                        <Image source={{ uri: hotel.image }} style={styles.hotelThumb} />
                                        <View style={styles.hotelBody}>
                                            <View style={styles.hotelHeader}>
                                                <Text style={styles.hotelName}>{hotel.name}</Text>
                                                <TouchableOpacity>
                                                    <Heart size={16} color={Colors.primary} fill={Colors.primary} />
                                                </TouchableOpacity>
                                            </View>
                                            <View style={styles.ratingRow}>
                                                {[1, 2, 3, 4, 5].map(s => (
                                                    <Star key={s} size={12} color={s <= hotel.rating ? '#F59E0B' : '#E2E8F0'} fill={s <= hotel.rating ? '#F59E0B' : 'transparent'} />
                                                ))}
                                            </View>
                                            <View style={styles.priceRow}>
                                                <Text style={styles.priceText}>₹{hotel.price}</Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* You May Also Like Section */}
                        {metaData?.you_may_also_like && metaData.you_may_also_like.length > 0 && (
                            <View style={styles.suggestSection}>
                                <Text style={styles.sectionTitle}>You May Also Like</Text>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestScroll}>
                                    {metaData.you_may_also_like.map((hotel: RecommendationHotel) => (
                                        <TouchableOpacity
                                            key={hotel.id}
                                            style={styles.suggestCard}
                                            onPress={() => router.push({ pathname: '/hotel-details', params: { id: hotel.id } })}
                                        >
                                            <View style={styles.suggestImageWrapper}>
                                                <Image source={{ uri: hotel.image }} style={styles.suggestImage} />
                                                <TouchableOpacity style={styles.suggestFav}>
                                                    <Heart size={14} color="#fff" />
                                                </TouchableOpacity>
                                            </View>
                                            <View style={styles.suggestContent}>
                                                <Text style={styles.suggestName}>{hotel.name}</Text>
                                                <View style={styles.suggestRating}>
                                                    {[1, 2, 3, 4, 5].map(s => (
                                                        <Star key={s} size={10} color={s <= hotel.rating ? '#F59E0B' : '#E2E8F0'} fill={s <= hotel.rating ? '#F59E0B' : 'transparent'} />
                                                    ))}
                                                </View>
                                                <View style={styles.suggestPriceRow}>
                                                    <Text style={styles.suggestPrice}>₹{hotel.price}</Text>
                                                </View>
                                                <View style={styles.suggestMeta}>
                                                    <Text style={styles.suggestLoc}><MapPin size={10} color="#94A3B8" /> {hotel.location}</Text>
                                                    <Text style={styles.suggestDist}>{hotel.distance}</Text>
                                                </View>
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>
                        )}
                    </>
                )}

                {/* Next Button */}
                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.nextButton, !searchQuery && styles.disabledBtn]}
                        onPress={handleNext}
                        disabled={!searchQuery}
                    >
                        <LinearGradient
                            colors={[Colors.primary, '#FB7185']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.nextGradient}
                        >
                            <Text style={styles.nextBtnText}>Confirm Destination</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>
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
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    headerBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0D1B34',
    },
    scrollContent: {
        paddingTop: 10,
    },
    contentWrapper: {
        paddingHorizontal: 24,
    },
    searchContainer: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 24,
        marginBottom: 20,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 15 },
        shadowOpacity: 0.1,
        shadowRadius: 25,
        elevation: 10,
        borderWidth: 1,
        borderColor: '#FEF2F2',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 60,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 20,
    },
    searchIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 14,
        color: '#0D1B34',
    },
    locationBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
    },
    locIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    locationText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
        letterSpacing: 0.5,
    },
    popularSection: {
        marginBottom: 30,
    },
    sectionLabel: {
        fontSize: 14,
        fontWeight: '800',
        color: '#64748B',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 15,
        marginLeft: 4,
    },
    chipsScroll: {
        marginHorizontal: -24,
        paddingHorizontal: 24,
    },
    chip: {
        backgroundColor: '#fff',
        paddingHorizontal: 18,
        paddingVertical: 10,
        borderRadius: 25,
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 1,
    },
    chipText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
    },
    historySection: {
        marginBottom: 30,
        paddingHorizontal: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 18,
    },
    historyList: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 8,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    historyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FAFC',
    },
    historyText: {
        marginLeft: 16,
        fontSize: 15,
        color: '#475569',
        fontWeight: '500',
        flex: 1,
    },
    recentSection: {
        marginBottom: 30,
        paddingHorizontal: 24,
    },
    hotelRowCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        flexDirection: 'row',
        padding: 12,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 3,
        borderWidth: 1,
        borderColor: '#F8FAFC',
    },
    hotelThumb: {
        width: 100,
        height: 100,
        borderRadius: 16,
    },
    hotelBody: {
        flex: 1,
        marginLeft: 15,
        justifyContent: 'space-between',
    },
    hotelHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    hotelName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
    },
    ratingRow: {
        flexDirection: 'row',
        gap: 2,
        marginTop: 2,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 5,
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
    discountBadge: {
        fontSize: 12,
        color: '#22C55E',
        fontWeight: '700',
        marginLeft: 8,
    },
    actionIcons: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    actionIcon: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    amenityIcons: {
        flexDirection: 'row',
        gap: 6,
        marginTop: 6,
    },
    dot: {
        width: 20,
        height: 15,
        borderRadius: 4,
        backgroundColor: '#FFF1F2',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    suggestSection: {
        marginBottom: 40,
    },
    suggestScroll: {
        paddingLeft: 24,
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
        paddingHorizontal: 24,
        marginTop: 10,
    },
    nextButton: {
        height: 60,
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 15,
        elevation: 6,
    },
    disabledBtn: {
        opacity: 0.5,
    },
    nextGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    nextBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
    },
});
