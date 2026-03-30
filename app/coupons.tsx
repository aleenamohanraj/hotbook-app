import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { homeService } from '@/services/homeService';
import { useRouter } from 'expo-router';
import { ArrowLeft, Copy } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Clipboard,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function CouponsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [offers, setOffers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchOffers();
    }, []);

    const fetchOffers = async () => {
        try {
            setIsLoading(true);
            setError(null);
            const response = await homeService.getCoupons(token);
            if (response.status === 'success') {
                setOffers(response.data);
            } else {
                setError('Failed to load offers');
            }
        } catch (err: any) {
            console.error('Error fetching offers:', err);
            setError(err.message || 'An error occurred while fetching offers');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = (code: string) => {
        Clipboard.setString(code);
        Alert.alert('Copied!', `Coupon code ${code} copied to clipboard.`);
    };

    if (isLoading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Fetching best offers...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity onPress={fetchOffers} style={styles.retryBtn}>
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Coupons</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {offers.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No coupons available at the moment.</Text>
                    </View>
                ) : (
                    offers.map((coupon) => {
                        let discountVal = '';
                        let labelText = '';

                        // Handle legacy discount_label or new API structure
                        if (coupon.discount_label) {
                            const parts = coupon.discount_label.split(' ');
                            discountVal = parts[0] || '';
                            labelText = parts.slice(1).join(' ') || 'OFF';
                        } else if (coupon.discount_value) {
                            discountVal = coupon.discount_type === 'percentage' || coupon.discount_type === 'percent'
                                ? `${parseFloat(coupon.discount_value)}%`
                                : `₹${parseFloat(coupon.discount_value)}`;
                            labelText = 'OFF';
                        }

                        const code = coupon.code || coupon.title;

                        return (
                            <View key={coupon.id} style={styles.couponCard}>
                                {/* Left Stub - Using Code */}
                                <View style={styles.stub}>
                                    <Text style={styles.stubText}>{code}</Text>
                                </View>

                                {/* Dotted Divider */}
                                <View style={styles.divider}>
                                    <View style={styles.dotLine} />
                                </View>

                                {/* Right Content */}
                                <View style={styles.mainContent}>
                                    <View style={styles.contentHeader}>
                                        <View style={styles.discountRow}>
                                            <Text style={styles.discountText}>{discountVal}</Text>
                                            <Text style={styles.label}>{labelText}</Text>
                                        </View>
                                        <TouchableOpacity onPress={() => handleCopy(code)}>
                                            <Copy size={18} color="#94A3B8" />
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={styles.description} numberOfLines={2}>{coupon.description}</Text>
                                </View>
                            </View>
                        );
                    })
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        fontSize: 14,
        color: '#EF4444',
        textAlign: 'center',
        marginBottom: 20,
    },
    retryBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryText: {
        color: '#fff',
        fontWeight: '600',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#94A3B8',
        fontSize: 14,
        textAlign: 'center',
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
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0D1B34',
    },
    scrollContent: {
        padding: 24,
    },
    couponCard: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 20,
        height: 120,
        marginBottom: 20,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        overflow: 'hidden',
    },
    stub: {
        width: 80, // Slightly wider for codes
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderRightWidth: 1,
        borderRightColor: 'transparent',
    },
    stubText: {
        fontSize: 14,
        fontWeight: '900',
        color: Colors.primary, // Using primary for the brand code
        transform: [{ rotate: '-90deg' }],
        width: 100,
        textAlign: 'center',
        letterSpacing: 2,
    },
    divider: {
        width: 2,
        height: '100%',
        paddingVertical: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    dotLine: {
        width: 1,
        height: '100%',
        borderWidth: 1,
        borderColor: '#FEE2E2',
        borderStyle: 'dashed',
        borderRadius: 1,
    },
    mainContent: {
        flex: 1,
        paddingHorizontal: 16,
        paddingVertical: 20,
        justifyContent: 'center',
    },
    contentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    discountRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    discountText: {
        fontSize: 24, // Adjusted for possibly longer currency strings
        fontWeight: '800',
        color: '#0D1B34',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
        marginLeft: 6,
    },
    description: {
        fontSize: 12,
        color: '#94A3B8',
        lineHeight: 18,
        fontWeight: '500',
    },
});
