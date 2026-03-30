import { useAuth } from '@/context/AuthContext';
import { reviewService, UserReview } from '@/services/reviewService';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowLeft, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function MyReviewsScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const [reviews, setReviews] = useState<UserReview[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, []);

    const fetchReviews = async () => {
        try {
            setIsLoading(true);
            const response = await reviewService.getUserReviews(token);
            if (response.status === 'success') {
                setReviews(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch reviews:', error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    };

    const onRefresh = () => {
        setIsRefreshing(true);
        fetchReviews();
    };

    const renderStars = (rating: number) => {
        return (
            <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                        key={s}
                        size={14}
                        color={s <= rating ? '#F59E0B' : '#E2E8F0'}
                        fill={s <= rating ? '#F59E0B' : 'transparent'}
                    />
                ))}
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>My Reviews</Text>
                <View style={{ width: 40 }} />
            </View>

            {isLoading && !isRefreshing ? (
                <View style={styles.loader}>
                    <ActivityIndicator size="large" color="#EF4444" />
                </View>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={['#EF4444']} />
                    }
                >
                    {reviews.length > 0 ? (
                        reviews.map((review) => (
                            <View key={review.id} style={styles.reviewCard}>
                                <View style={styles.cardTop}>
                                    <Image source={{ uri: review.property_image }} style={styles.hotelImage} />
                                    <View style={styles.cardInfo}>
                                        <Text style={styles.hotelName}>{review.property_name}</Text>
                                        <View style={styles.metaRow}>
                                            {renderStars(review.rating)}
                                            <Text style={styles.dateText}>{review.date}</Text>
                                        </View>
                                    </View>
                                </View>
                                <View style={styles.reviewContent}>
                                    <Text style={styles.reviewText}>"{review.comment}"</Text>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>You haven't written any reviews yet.</Text>
                        </View>
                    )}

                    <View style={{ height: 40 }} />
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
    reviewCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    cardTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    hotelImage: {
        width: 60,
        height: 60,
        borderRadius: 12,
    },
    cardInfo: {
        flex: 1,
        marginLeft: 15,
    },
    hotelName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 4,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    starsRow: {
        flexDirection: 'row',
        gap: 4,
    },
    dateText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    reviewContent: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        borderStyle: 'dashed',
    },
    reviewText: {
        fontSize: 14,
        lineHeight: 22,
        color: '#64748B',
        fontStyle: 'italic',
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 16,
        color: '#94A3B8',
        fontWeight: '500',
    },
});
