import HotelCard from '@/components/HotelCard';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { homeService } from '@/services/homeService';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function NearbyHotelsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [hotels, setHotels] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchHotels();
    }, []);

    const fetchHotels = async () => {
        try {
            setIsLoading(true);
            let coords: { latitude: number; longitude: number } | undefined;
            const { status } = await Location.getForegroundPermissionsAsync();

            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({});
                coords = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
            }

            const response = await homeService.getHomeData(token, coords?.latitude, coords?.longitude, 50);
            if (response.success && response.data.nearby_hotels) {
                setHotels(response.data.nearby_hotels);
            }
        } catch (error) {
            console.error('Failed to fetch hotels:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={28} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Nearby Hotels</Text>
                <View style={{ width: 44 }} />
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {hotels.map((hotel) => (
                        <View key={hotel.id} style={styles.cardWrapper}>
                            <HotelCard
                                key={hotel.id}
                                horizontal={false}
                                hotel={{
                                    id: hotel.id.toString(),
                                    name: hotel.hotel_name,
                                    location: hotel.address,
                                    distance: hotel.distance_label,
                                    rating: hotel.rating,
                                    price: typeof hotel.price.amount === 'string' ? parseFloat(hotel.price.amount) : hotel.price.amount,
                                    photos: [hotel.image],
                                    isFreeCancellation: true,
                                    isWifi: true,
                                    isBreakfast: true,
                                }}
                                onPress={() => router.push({ pathname: '/hotel-details', params: { id: hotel.id } })}
                            />
                        </View>
                    ))}
                </ScrollView>
            )}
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
        paddingHorizontal: 16,
        height: 60,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backBtn: {
        width: 44,
        height: 44,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    scrollContent: {
        padding: 16,
    },
    cardWrapper: {
        marginBottom: 20,
        width: '100%',
    },
});
