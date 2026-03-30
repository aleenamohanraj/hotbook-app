import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSaved } from '@/context/SavedContext';
import { DealOfTheDay, homeService } from '@/services/homeService';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function DealsOfTheDayScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { isSavedInAnyCollection } = useSaved();
    const [deals, setDeals] = useState<DealOfTheDay[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [countdown, setCountdown] = useState('00:00:00');

    useEffect(() => {
        fetchDeals();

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
        const interval = setInterval(tick, 1000);
        return () => clearInterval(interval);
    }, []);

    const fetchDeals = async () => {
        try {
            setIsLoading(true);
            const response = await homeService.getDealsOfTheDay(token);
            if (response.status === 'success') {
                setDeals(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch deals:', error);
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
                <Text style={styles.headerTitle}>Deals Of The Day</Text>
                <View style={{ width: 44 }} />
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {deals.map((deal) => (
                        <TouchableOpacity
                            key={deal.id}
                            style={styles.dealContainer}
                            activeOpacity={0.92}
                            onPress={() => router.push({ pathname: '/hotel-details', params: { id: deal.property.id } })}
                        >
                            <Image source={{ uri: deal.property.image }} style={styles.dealImage} />
                            <View style={styles.dealBadge}>
                                <Text style={styles.dealBadgeText}>{deal.discount_label}</Text>
                            </View>

                            <View style={styles.dealOverlay}>
                                <View style={styles.dealRedBox}>
                                    <Text style={styles.dealLabel}>Deal Of{"\n"}The Day</Text>
                                    <Text style={styles.dealCountdown}>{countdown}</Text>
                                </View>
                                <View style={styles.dealInfo}>
                                    <Text style={styles.dealHotelName} numberOfLines={1}>{deal.property.name}</Text>
                                    <View style={styles.dealPriceRow}>
                                        <Text style={styles.dealOriginalPrice}>₹{deal.pricing.original_price}</Text>
                                        <Text style={styles.dealDiscountedPrice}>₹{deal.pricing.discounted_price}</Text>
                                    </View>
                                </View>
                            </View>
                        </TouchableOpacity>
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
    dealContainer: {
        borderRadius: 24,
        overflow: 'hidden',
        backgroundColor: '#fff',
        marginBottom: 20,
        height: 220,
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3,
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
        backgroundColor: 'rgba(0,0,0,0.6)',
        padding: 16,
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
        minWidth: 80,
    },
    dealLabel: {
        color: '#fff',
        fontWeight: '900',
        fontSize: 12,
        textAlign: 'center',
        lineHeight: 16,
    },
    dealCountdown: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '800',
        marginTop: 4,
        fontVariant: ['tabular-nums'],
    },
    dealInfo: {
        flex: 1,
    },
    dealHotelName: {
        color: '#fff',
        fontWeight: '800',
        fontSize: 18,
        marginBottom: 4,
    },
    dealPriceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    dealOriginalPrice: {
        color: 'rgba(255,255,255,0.7)',
        fontSize: 14,
        textDecorationLine: 'line-through',
    },
    dealDiscountedPrice: {
        color: '#4ADE80',
        fontWeight: '800',
        fontSize: 20,
    },
});
