import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSearch } from '@/context/SearchContext';
import { bookingService, PrepareBookingResponse } from '@/services/bookingService';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, ChevronLeft, CreditCard, Home, Info, Users } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function BookingConfirmScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { checkIn, checkOut, totalAdults, totalChildren, totalRooms } = useSearch();
    const params = useLocalSearchParams();

    const {
        propertyId,
        roomId,
        firstName,
        lastName,
        email,
        phone,
        hasTripProtection,
        couponCode
    } = params;

    const [bookingData, setBookingData] = useState<PrepareBookingResponse['data'] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        fetchSummary();
    }, []);

    const fetchSummary = async () => {
        try {
            setIsLoading(true);
            const response = await bookingService.prepareBooking({
                property_id: Number(propertyId),
                room_id: Number(roomId),
                check_in: checkIn || '2026-03-30',
                check_out: checkOut || '2026-03-31',
                adults: totalAdults || 2,
                children: totalChildren || 0,
                rooms_count: totalRooms || 1,
                has_trip_protection: hasTripProtection === '1',
                coupon_code: (couponCode as string) || undefined
            }, token);

            if (response.status === 'success') {
                setBookingData(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch summary:', error);
            Alert.alert('Error', 'Failed to load booking summary');
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfirmBooking = async () => {
        try {
            setIsCreating(true);
            const response = await bookingService.createBooking({
                property_id: Number(propertyId),
                room_id: Number(roomId),
                check_in: checkIn || '2026-03-30',
                check_out: checkOut || '2026-03-31',
                adults: totalAdults || 2,
                children: totalChildren || 0,
                rooms_count: totalRooms || 1,
                has_trip_protection: hasTripProtection === '1',
                coupon_code: (couponCode as string) || undefined,
                guest: [
                    {
                        first_name: firstName as string,
                        last_name: lastName as string,
                        email: email as string,
                        mobile_number: phone as string,
                        country: "India",
                        country_code: "+91"
                    }
                ]
            }, token);

            if (response.status === 'success') {
                // Navigate to payment screen with newly created booking ID
                router.push({
                    pathname: '/booking-success',
                    params: { bookingId: response.data.id }
                });
            } else {
                Alert.alert('Booking Error', response.message || 'Failed to create booking');
            }
        } catch (error: any) {
            console.error('Booking creation failed:', error);
            Alert.alert('Error', error.message || 'An unexpected error occurred during booking');
        } finally {
            setIsCreating(false);
        }
    };

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!bookingData) return null;

    const { property, booking_summary, selected_room, price_summary } = bookingData;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ChevronLeft size={24} color={Colors.light.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Confirm Booking</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Hotel Summary */}
                <View style={styles.card}>
                    <View style={styles.hotelInfo}>
                        <View>
                            <Text style={styles.hotelName}>{property.name}</Text>
                            <Text style={styles.hotelLocation}>{property.location}</Text>
                        </View>
                        <View style={styles.hotelBadge}>
                            <Text style={styles.badgeText}>Luxury</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.detailsRow}>
                        <View style={styles.detailItem}>
                            <Calendar size={18} color={Colors.primary} />
                            <View style={styles.detailText}>
                                <Text style={styles.detailLabel}>Check-in</Text>
                                <Text style={styles.detailValue}>{booking_summary.check_in}</Text>
                            </View>
                        </View>
                        <View style={styles.detailItem}>
                            <Calendar size={18} color={Colors.primary} />
                            <View style={styles.detailText}>
                                <Text style={styles.detailLabel}>Check-out</Text>
                                <Text style={styles.detailValue}>{booking_summary.check_out}</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.detailsRow}>
                        <View style={styles.detailItem}>
                            <Users size={18} color={Colors.primary} />
                            <View style={styles.detailText}>
                                <Text style={styles.detailLabel}>Guests</Text>
                                <Text style={styles.detailValue}>{booking_summary.guests_label}</Text>
                            </View>
                        </View>
                        <View style={styles.detailItem}>
                            <Home size={18} color={Colors.primary} />
                            <View style={styles.detailText}>
                                <Text style={styles.detailLabel}>Rooms</Text>
                                <Text style={styles.detailValue}>{booking_summary.rooms_label} · {selected_room.name}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Cancellation Policy */}
                <View style={styles.policyCard}>
                    <Info size={20} color={Colors.accent} />
                    <View style={styles.policyText}>
                        <Text style={styles.policyTitle}>{selected_room.cancellation}</Text>
                        <Text style={styles.policyDesc}>Hotel policies apply to this booking.</Text>
                    </View>
                </View>

                {/* Price Breakdown */}
                <Text style={styles.sectionTitle}>Price Summary</Text>
                <View style={styles.card}>
                    <View style={styles.priceRow}>
                        <Text style={styles.priceItemLabel}>{price_summary.currency}{price_summary.base_fare} x {price_summary.nights} nights</Text>
                        <Text style={styles.priceItemValue}>{price_summary.currency}{price_summary.subtotal}</Text>
                    </View>

                    {price_summary.coupon_discount > 0 && (
                        <View style={[styles.priceRow, styles.discountRow]}>
                            <Text style={styles.discountLabel}>Coupon Discount ({price_summary.coupon_applied?.code})</Text>
                            <Text style={styles.discountValue}>- {price_summary.currency}{price_summary.coupon_discount}</Text>
                        </View>
                    )}

                    {price_summary.trip_protection_price > 0 && (
                        <View style={styles.priceRow}>
                            <Text style={styles.priceItemLabel}>Trip Secure</Text>
                            <Text style={styles.priceItemValue}>{price_summary.currency}{price_summary.trip_protection_price}</Text>
                        </View>
                    )}

                    <View style={styles.priceRow}>
                        <Text style={styles.priceItemLabel}>Taxes & Fees</Text>
                        <Text style={styles.priceItemValue}>{price_summary.currency}{price_summary.taxes_and_fees}</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total Amount</Text>
                        <Text style={styles.totalValue}>{price_summary.currency}{price_summary.total_amount}</Text>
                    </View>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Action Bar */}
            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.payButton, isCreating && { opacity: 0.7 }]}
                    onPress={handleConfirmBooking}
                    disabled={isCreating}
                >
                    <LinearGradient
                        colors={[Colors.primary, '#4f46e5']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.payBtnGradient}
                    >
                        {isCreating ? (
                            <ActivityIndicator size="small" color="#fff" />
                        ) : (
                            <>
                                <CreditCard size={20} color="#fff" style={{ marginRight: 10 }} />
                                <Text style={styles.payBtnText}>Proceed to Payment</Text>
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: Colors.light.border,
    },
    backButton: {
        padding: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    content: {
        flex: 1,
        padding: 20,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    hotelInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    hotelName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    hotelLocation: {
        fontSize: 13,
        color: Colors.light.textMuted,
        marginTop: 4,
    },
    hotelBadge: {
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 11,
        fontWeight: '700',
        color: Colors.primary,
    },
    divider: {
        height: 1,
        backgroundColor: Colors.light.border,
        marginVertical: 16,
    },
    detailsRow: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    detailItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailText: {
        marginLeft: 12,
    },
    detailLabel: {
        fontSize: 11,
        color: Colors.light.textMuted,
    },
    detailValue: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.light.text,
    },
    policyCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        padding: 16,
        borderRadius: 16,
        marginBottom: 24,
    },
    policyText: {
        marginLeft: 12,
    },
    policyTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#065f46',
    },
    policyDesc: {
        fontSize: 12,
        color: '#065f46',
        marginTop: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginBottom: 16,
        marginLeft: 4,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    priceItemLabel: {
        fontSize: 14,
        color: Colors.light.textMuted,
    },
    priceItemValue: {
        fontSize: 14,
        fontWeight: '500',
        color: Colors.light.text,
    },
    discountRow: {
        marginBottom: 4,
    },
    discountLabel: {
        fontSize: 14,
        color: Colors.accent,
        fontWeight: '500',
    },
    discountValue: {
        fontSize: 14,
        color: Colors.accent,
        fontWeight: '700',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    totalValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 20,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        borderTopWidth: 1,
        borderTopColor: Colors.light.border,
    },
    payButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    payBtnGradient: {
        height: 56,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    payBtnText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
});
