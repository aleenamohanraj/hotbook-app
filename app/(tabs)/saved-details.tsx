import HotelCard from '@/components/HotelCard';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { wishlistService } from '@/services/wishlistService';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    MoreVertical,
    Share2
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';


export default function SavedDetailsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { id, name } = useLocalSearchParams();
    const [savedHotels, setSavedHotels] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (token && id) {
            fetchHotels();
        }
    }, [id, token]);

    const fetchHotels = async () => {
        if (!token || !id) return;
        try {
            setIsLoading(true);
            const response = await wishlistService.getWishlistHotels(id as string, token);
            if (response.status === 'success') {
                const mapped = response.data.map((h: any) => ({
                    id: h.id.toString(),
                    name: h.name,
                    location: h.location,
                    rating: parseFloat(h.rating) || 0,
                    price: parseFloat(h.price?.amount) || 0,
                    photos: [h.image],
                    isFreeCancellation: true,
                    isWifi: true,
                    isBreakfast: true,
                }));
                setSavedHotels(mapped);
            }
        } catch (error) {
            console.error('Failed to fetch wishlist hotels:', error);
        } finally {
            setIsLoading(false);
        }
    };


    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.push('/(tabs)/saved')} style={styles.headerBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle} numberOfLines={1}>{name}</Text>
                <TouchableOpacity style={styles.headerBtn}>
                    <MoreVertical size={24} color="#000" />
                </TouchableOpacity>
            </View>


            {/* Hotel List */}
            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
                    {savedHotels.length > 0 ? (
                        savedHotels.map((hotel) => (
                            <View key={hotel.id} style={styles.cardWrapper}>
                                <HotelCard
                                    hotel={hotel}
                                    onPress={() => router.push({ pathname: '/hotel-details', params: { id: hotel.id } })}
                                />
                                <TouchableOpacity style={styles.shareBtn}>
                                    <Share2 size={18} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No items saved in this collection yet.</Text>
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
        flex: 1,
        fontSize: 20,
        fontWeight: '700',
        color: '#0D1B34',
        textAlign: 'center',
        marginHorizontal: 10,
    },
    listContent: {
        paddingHorizontal: 24,
        paddingBottom: 100,
    },
    cardWrapper: {
        position: 'relative',
        marginBottom: 20,
    },
    shareBtn: {
        position: 'absolute',
        top: 16,
        right: 55, // Positioned left of the heart icon
        backgroundColor: 'rgba(0,0,0,0.3)',
        width: 36,
        height: 36,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    }
});
