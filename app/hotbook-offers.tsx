import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { homeService } from '@/services/homeService';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HotbookOffersScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [offers, setOffers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchOffers();
    }, []);

    const fetchOffers = async () => {
        try {
            setIsLoading(true);
            const response = await homeService.getHomeData(token);
            if (response.success && response.data.offers) {
                setOffers(response.data.offers);
            }
        } catch (error) {
            console.error('Failed to fetch offers:', error);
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
                <Text style={styles.headerTitle}>Hotbook Offers</Text>
                <View style={{ width: 44 }} />
            </View>

            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    {offers.map((offer) => (
                        <View key={offer.id} style={styles.offerCard}>
                            <LinearGradient
                                colors={offer.id % 2 === 0 ? ['#4F46E5', '#3730A3'] : ['#EC4899', '#BE185D']}
                                style={styles.offerGradient}
                            >
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.offerTitle}>{offer.title}</Text>
                                    <Text style={styles.offerText}>{offer.description}</Text>
                                    <Text style={styles.offerCode}>CODE: HOTBOOK{offer.id}</Text>
                                </View>
                                <TouchableOpacity style={styles.offerBtn}>
                                    <Text style={[styles.offerBtnText, { color: offer.id % 2 === 0 ? '#3730A3' : '#BE185D' }]}>Claim Now</Text>
                                </TouchableOpacity>
                            </LinearGradient>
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
    offerCard: {
        marginBottom: 16,
        borderRadius: 20,
        overflow: 'hidden',
    },
    offerGradient: {
        padding: 24,
        flexDirection: 'column',
        minHeight: 160,
    },
    offerTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: '#fff',
        marginBottom: 8,
    },
    offerText: {
        fontSize: 14,
        color: '#fff',
        opacity: 0.9,
        marginBottom: 20,
    },
    offerCode: {
        fontSize: 12,
        color: '#fff',
        fontWeight: '700',
        opacity: 0.8,
    },
    offerBtn: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 12,
        marginTop: 16,
        alignSelf: 'flex-start',
    },
    offerBtnText: {
        fontWeight: 'bold',
    },
});
