import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { bookingService } from '@/services/bookingService';
import { reviewService } from '@/services/reviewService';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MoreVertical, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function RateStayScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const params = useLocalSearchParams();
    const [rating, setRating] = useState(0);
    const [review, setReview] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [dynamicPropertyId, setDynamicPropertyId] = useState<number | null>(null);

    useEffect(() => {
        if (params.property_id) {
            setDynamicPropertyId(Number(params.property_id));
        } else if (params.booking_id) {
            fetchBookingDetails();
        }
    }, [params.property_id, params.booking_id]);

    const fetchBookingDetails = async () => {
        try {
            const response = await bookingService.getBookingDetails(params.booking_id as string, token);
            if (response.status === 'success' && response.data.room_details.property_id) {
                setDynamicPropertyId(response.data.room_details.property_id);
            }
        } catch (error) {
            console.error('Failed to fetch booking details for property_id', error);
        }
    };

    const handleSubmit = async () => {
        if (rating === 0) {
            Alert.alert('Selection Required', 'Please select a star rating to continue');
            return;
        }

        const propertyId = dynamicPropertyId || Number(params.property_id);
        if (!propertyId) {
            Alert.alert('Error', 'Property information is missing. Please try again later.');
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await reviewService.submitReview({
                property_id: propertyId,
                booking_id: Number(params.booking_id),
                rating: rating,
                comment: review
            }, token);

            if (response.status === 'success') {
                Alert.alert('Thank You', String(response.message || 'Review submitted successfully!'));
                router.replace('/(tabs)/explore');
            }
        } catch (error: any) {
            Alert.alert('Error', String(error.message || 'Failed to submit review. Please try again.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Rate Your Stay</Text>
                <TouchableOpacity style={styles.headerBtn}>
                    <MoreVertical size={24} color="#000" />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.card}>
                        <View style={styles.hotelInfo}>
                            <Text style={styles.hotelName}>{params.property_name || 'Blue Ocean'}</Text>
                            <Text style={styles.hotelDate}>Stayed: {params.check_in} - {params.check_out}</Text>
                        </View>

                        <Text style={styles.question}>How was your experience?</Text>
                        <View style={styles.starsContainer}>
                            {[1, 2, 3, 4, 5].map((star) => (
                                <TouchableOpacity
                                    key={star}
                                    onPress={() => setRating(star)}
                                    activeOpacity={0.7}
                                >
                                    <Star
                                        size={44}
                                        color={star <= rating ? "#F59E0B" : "#E2E8F0"}
                                        fill={star <= rating ? "#F59E0B" : "transparent"}
                                    />
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.label}>Write a Review</Text>
                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                placeholder="Share your thoughts about the stay..."
                                multiline
                                numberOfLines={6}
                                value={review}
                                onChangeText={setReview}
                                placeholderTextColor="#94A3B8"
                            />
                        </View>
                    </View>

                    <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
                        <LinearGradient
                            colors={[Colors.primary, '#FB7185']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.btnGradient}
                        >
                            {isSubmitting ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.btnText}>Submit Feedback</Text>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </ScrollView>
            </KeyboardAvoidingView>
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
        fontSize: 20,
        fontWeight: '700',
        color: '#0D1B34',
        textAlign: 'center',
        flex: 1,
        marginHorizontal: 10,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 10,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 24,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    hotelInfo: {
        alignItems: 'center',
        marginBottom: 30,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        borderStyle: 'dashed',
    },
    hotelName: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0D1B34',
    },
    hotelDate: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 6,
        fontWeight: '500',
    },
    question: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
        textAlign: 'center',
        marginBottom: 20,
    },
    starsContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 10,
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 16,
    },
    inputWrapper: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        minHeight: 140,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#0D1B34',
        textAlignVertical: 'top',
        fontWeight: '500',
    },
    submitBtn: {
        marginTop: 10,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    btnGradient: {
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    btnText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
});
