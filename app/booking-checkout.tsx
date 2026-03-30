import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSearch } from '@/context/SearchContext';
import { bookingService, PrepareBookingResponse } from '@/services/bookingService';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ChevronDown, ChevronUp, Info, Share2, Star } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Dimensions, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const { width } = Dimensions.get('window');

export default function BookingCheckoutScreen() {
    const router = useRouter();
    const { propertyId, roomId } = useLocalSearchParams();
    const { token } = useAuth();
    const { checkIn, checkOut, totalAdults, totalChildren, totalRooms } = useSearch();

    const [bookingData, setBookingData] = useState<PrepareBookingResponse['data'] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [hasTripProtection, setHasTripProtection] = useState(false);
    const [couponCode, setCouponCode] = useState('');
    const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
    const [showPriceBreakup, setShowPriceBreakup] = useState(true);
    const [showAllPolicies, setShowAllPolicies] = useState(false);

    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [additionalGuests, setAdditionalGuests] = useState<Array<{ id: number; firstName: string; lastName: string }>>([]);
    const [isBookingLoading, setIsBookingLoading] = useState(false);

    useEffect(() => {
        fetchBookingDetails();
    }, [propertyId, roomId, hasTripProtection]);

    const fetchBookingDetails = async (appliedCoupon?: string) => {
        if (!propertyId || !roomId) return;

        try {
            if (!appliedCoupon) setIsLoading(true);
            // setIsApplyingCoupon(true) is now handled by handleApplyCoupon
            // if (appliedCoupon && !isApplyingCoupon) setIsApplyingCoupon(true); // This might be needed if fetchBookingDetails is called directly with appliedCoupon outside handleApplyCoupon

            const response = await bookingService.prepareBooking({
                property_id: Number(propertyId),
                room_id: Number(roomId),
                check_in: checkIn || '2026-03-30',
                check_out: checkOut || '2026-03-31',
                adults: totalAdults || 2,
                children: totalChildren || 0,
                rooms_count: totalRooms || 1,
                has_trip_protection: hasTripProtection,
                coupon_code: appliedCoupon || couponCode || undefined
            }, token);

            if (response.status === 'success') {
                setBookingData(response.data);
                if (response.data.guest_info_defaults) {
                    if (!firstName) setFirstName(response.data.guest_info_defaults.first_name);
                    if (!email) setEmail(response.data.guest_info_defaults.email);
                    if (!phone) setPhone(response.data.guest_info_defaults.phone);
                }
                // Clear input only on success if we want, or keep it.
            } else {
                // Handle API-specific errors for coupon application
                if (appliedCoupon && response.message) {
                    Alert.alert('Invalid Coupon', response.message, [{ text: 'OK' }]);
                    setCouponCode(''); // Clear the invalid code
                } else {
                    setError(response.message || 'Failed to load booking details');
                }
            }
        } catch (err: any) {
            console.error('Error fetching booking details:', err);
            if (isApplyingCoupon) {
                // If the error occurred while applying a coupon specifically
                Alert.alert('Invalid Coupon', 'The coupon code you entered is invalid or already used.', [{ text: 'OK' }]);
                setCouponCode(''); // Clear the invalid code
            } else {
                setError(err.message || 'An error occurred while loading booking details');
            }
        } finally {
            setIsLoading(false);
            setIsApplyingCoupon(false);
        }
    };

    const handleApplyCoupon = (code: string) => {
        setIsApplyingCoupon(true);
        setCouponCode(code);
        fetchBookingDetails(code);
    };

    const handleConfirmBooking = async () => {
        if (!firstName || !lastName || !email || !phone) {
            Alert.alert('Incomplete Information', 'Please fill in all guest details before confirming.');
            return;
        }

        try {
            setIsBookingLoading(true);
            const response = await bookingService.createBooking({
                property_id: Number(propertyId),
                room_id: Number(roomId),
                check_in: checkIn || '2026-03-30',
                check_out: checkOut || '2026-03-31',
                adults: totalAdults || 2,
                children: totalChildren || 0,
                rooms_count: totalRooms || 1,
                has_trip_protection: hasTripProtection,
                coupon_code: couponCode || undefined,
                guest: [
                    {
                        first_name: firstName,
                        last_name: lastName,
                        email: email,
                        mobile_number: phone,
                        country: "India",
                        country_code: "+91"
                    },
                    ...additionalGuests.filter(g => g.firstName).map(g => ({
                        first_name: g.firstName,
                        last_name: g.lastName,
                        email: email, // Defaulting to primary contact for additional guests
                        mobile_number: phone,
                        country: "India",
                        country_code: "+91"
                    }))
                ]
            }, token);

            if (response.status === 'success') {
                router.replace({
                    pathname: '/booking-success',
                    params: { bookingId: response.data.id }
                });
            } else {
                Alert.alert('Booking Failed', response.message || 'Something went wrong.');
            }
        } catch (err: any) {
            console.error('Final booking error:', err);
            Alert.alert('Error', err.message || 'An unexpected error occurred during booking.');
        } finally {
            setIsBookingLoading(false);
        }
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (error || !bookingData) {
        return (
            <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error || 'Something went wrong'}</Text>
                <TouchableOpacity onPress={() => fetchBookingDetails()} style={styles.retryBtn}>
                    <Text style={{ color: '#fff' }}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const { property, booking_summary, selected_room, rules_and_policies, price_summary, trip_protection, coupon_codes } = bookingData;

    return (
        <View style={styles.container}>
            <SafeAreaView style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.headerBtn}>
                    <Share2 size={24} color="#000" />
                </TouchableOpacity>
            </SafeAreaView>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Hotel Summary Card */}
                <View style={styles.card}>
                    <View style={styles.summaryRow}>
                        <View style={styles.thumbnailWrapper}>
                            <Image
                                source={{ uri: property.image }}
                                style={styles.thumbnail}
                            />
                            <View style={styles.ratingLabel}>
                                <Star size={8} color="#F59E0B" fill="#F59E0B" style={{ marginRight: 2 }} />
                                <Star size={8} color="#F59E0B" fill="#F59E0B" style={{ marginRight: 2 }} />
                                <Star size={8} color="#F59E0B" fill="#F59E0B" />
                            </View>
                        </View>
                        <View style={styles.summaryInfo}>
                            <View style={styles.certifiedBadge}>
                                <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/11104/11104192.png' }} style={styles.badgeIcon} />
                                <Text style={styles.certifiedText}>Hotbook Certified</Text>
                            </View>
                            <Text style={styles.hotelName}>{property.name}</Text>
                            <Text style={styles.hotelArea}>{property.location}</Text>
                            <View style={styles.ratingRow}>
                                <View style={styles.ratingPill}>
                                    <Star size={10} color="#F59E0B" fill="#F59E0B" />
                                    <Text style={styles.ratingValue}>{property.rating}/5</Text>
                                </View>
                                <Text style={styles.ratingCountText}>{property.total_ratings} rating</Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    {/* Date Row */}
                    <View style={styles.dateSection}>
                        <View style={styles.dateCol}>
                            <Text style={styles.dateLabel}>Check-In Date</Text>
                            <Text style={styles.dateValue}>{booking_summary.check_in}</Text>
                        </View>
                        <View style={styles.nightIndicator}>
                            <View style={styles.indicatorLine} />
                            <View style={styles.indicatorPill}>
                                <Text style={styles.indicatorPillText}>{booking_summary.nights} {booking_summary.nights === 1 ? 'Night' : 'Nights'}</Text>
                            </View>
                            <View style={styles.indicatorLine} />
                        </View>
                        <View style={styles.dateCol}>
                            <Text style={styles.dateLabel}>Check-Out Date</Text>
                            <Text style={styles.dateValue}>{booking_summary.check_out}</Text>
                        </View>
                    </View>

                    {/* Guests Row */}
                    <View style={styles.guestsPill}>
                        <Text style={styles.guestsLabel}>Guests & Rooms</Text>
                        <Text style={styles.guestsValue}>{booking_summary.guests_label} · {booking_summary.rooms_label}</Text>
                    </View>
                </View>

                {/* Selected Room Details */}
                <View style={styles.card}>
                    <Text style={styles.roomTypeTitle}>{selected_room.name}</Text>
                    <View style={styles.bulletRow}>
                        <View style={styles.solidDot} />
                        <Text style={styles.bulletText}>
                            {selected_room.meal_option === 'Room Without Breakfast' ? 'Breakfast included' : selected_room.meal_option}
                        </Text>
                    </View>
                    <View style={styles.bulletRow}>
                        <View style={styles.solidDot} />
                        <Text style={styles.bulletText}>{selected_room.cancellation}</Text>
                    </View>


                </View>

                {/* Rules & Policies */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Property Rules And Policies</Text>
                    <View style={styles.policyGrid}>
                        {(showAllPolicies ? rules_and_policies.policies : rules_and_policies.policies.slice(0, 3)).map((p, idx) => (
                            <View key={idx} style={styles.policyItem}>
                                <View style={styles.redDotWrapper}>
                                    <View style={styles.redDotOuter}>
                                        <View style={styles.redDotInner} />
                                    </View>
                                </View>
                                <Text style={styles.pText}>{p}</Text>
                            </View>
                        ))}
                    </View>
                    {rules_and_policies.policies.length > 3 && (
                        <TouchableOpacity onPress={() => setShowAllPolicies(!showAllPolicies)}>
                            <Text style={styles.seeMoreLink}>{showAllPolicies ? 'See Less' : 'See All'}</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Price Summary */}
                <View style={styles.card}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Price Summary</Text>
                        <TouchableOpacity
                            style={styles.linkRow}
                            onPress={() => setShowPriceBreakup(!showPriceBreakup)}
                        >
                            <Text style={styles.linkTextBlue}>{showPriceBreakup ? 'Hide Price Breakup' : 'Show Price Breakup'}</Text>
                            {showPriceBreakup ? <ChevronUp size={16} color="#3B82F6" /> : <ChevronDown size={16} color="#3B82F6" />}
                        </TouchableOpacity>
                    </View>

                    {showPriceBreakup && (
                        <>
                            <View style={styles.priceDetailRow}>
                                <Text style={styles.priceLabel}>Base Fare <Text style={styles.mutedTextSmall}>({price_summary.rooms_count} Room · {price_summary.nights} {price_summary.nights === 1 ? 'Night' : 'Nights'})</Text></Text>
                                <Text style={styles.priceValueBold}>{price_summary.currency}{price_summary.base_fare}</Text>
                            </View>

                            <View style={styles.priceDetailRow}>
                                <Text style={styles.priceLabel}>Discount By Property {price_summary.offer_label && <Text style={styles.discountValueText}>({price_summary.offer_label})</Text>}</Text>
                                <Text style={styles.discountValueText}>-{price_summary.currency}{price_summary.property_discount}</Text>
                            </View>

                            <View style={styles.priceDetailRow}>
                                <Text style={styles.priceLabel}>Price After Discount</Text>
                                <Text style={styles.priceValueBold}>{price_summary.currency}{price_summary.price_after_property_discount}</Text>
                            </View>

                            {price_summary.coupon_applied && (
                                <View style={styles.priceDetailRow}>
                                    <View style={styles.labelWithIcon}>
                                        <Text style={styles.promotionLabel}>Promotion: <Text style={{ fontWeight: '800' }}>{price_summary.coupon_applied.code}</Text></Text>
                                        <TouchableOpacity onPress={() => handleApplyCoupon('')}>
                                            <Text style={styles.removeCouponText}>Remove</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <Text style={styles.promotionValue}>-{price_summary.currency}{price_summary.coupon_discount}</Text>
                                </View>
                            )}

                            {hasTripProtection && (
                                <View style={styles.priceDetailRow}>
                                    <Text style={styles.priceLabel}>Trip Secure</Text>
                                    <Text style={styles.priceValueBold}>{price_summary.currency}{price_summary.trip_protection_price}</Text>
                                </View>
                            )}

                            <View style={styles.priceDetailRow}>
                                <View style={styles.labelWithIcon}>
                                    <Text style={styles.priceLabel}>Taxes & Service Fees</Text>
                                    <Info size={14} color="#94A3B8" />
                                </View>
                                <Text style={styles.priceValueBold}>{price_summary.currency}{price_summary.taxes_and_fees}</Text>
                            </View>

                            <View style={styles.dottedDivider} />
                        </>
                    )}

                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabelText}>Total Amount To Be Paid</Text>
                        <Text style={styles.totalValueText}>{price_summary.currency}{price_summary.total_amount}</Text>
                    </View>
                </View>

                {/* Coupon Codes */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Coupon Codes</Text>
                    <View style={styles.couponInputWrapper}>
                        <TextInput
                            style={styles.couponInput}
                            placeholder="Enter Your Coupon Code"
                            placeholderTextColor="#CBD5E1"
                            value={couponCode}
                            onChangeText={setCouponCode}
                        />
                        <TouchableOpacity
                            style={styles.manualApplyBtn}
                            onPress={() => handleApplyCoupon(couponCode)}
                            disabled={!couponCode || isApplyingCoupon}
                        >
                            <Text style={styles.manualApplyText}>{isApplyingCoupon ? 'Wait..' : 'Apply'}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.couponList}>
                        {coupon_codes.filter(c => !c.is_used).map((c, idx) => {
                            const colors = ['#FFF1F2', '#FEF2F2', '#FFF7ED'];
                            const iconColors = ['#EF4444', '#9D174D', '#F97316'];
                            return (
                                <View key={idx} style={styles.couponCard}>
                                    <View style={[styles.couponIconBox, { backgroundColor: colors[idx % 3] }]}>
                                        <Star size={20} color={iconColors[idx % 3]} fill={iconColors[idx % 3]} />
                                    </View>
                                    <View style={styles.couponMain}>
                                        <Text style={styles.couponTitleText}>{c.title}</Text>
                                        <Text style={styles.couponDescText}>{c.description}</Text>
                                    </View>
                                    <View style={styles.couponRight}>
                                        <Text style={styles.offLabelText}>{c.discount_label}</Text>
                                        <TouchableOpacity
                                            style={styles.applyBtn}
                                            onPress={() => handleApplyCoupon(c.code)}
                                            disabled={isApplyingCoupon}
                                        >
                                            <Text style={styles.applyText}>Apply</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })}
                        {coupon_codes.filter(c => !c.is_used).length === 0 && (
                            <Text style={{ fontSize: 12, color: '#94A3B8', textAlign: 'center', marginTop: 10 }}>
                                No active coupons available at the moment.
                            </Text>
                        )}
                    </View>
                </View>

                {/* Booking For Section */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>I'm Making A Booking For</Text>

                    <View style={styles.formGroup}>
                        <View style={styles.inputContainer}>
                            <View style={styles.labelWrapper}><Text style={styles.inputLabel}>First Name</Text></View>
                            <TextInput
                                style={styles.inputField}
                                placeholder="Enter First Name"
                                value={firstName}
                                onChangeText={setFirstName}
                            />
                        </View>
                        <View style={styles.inputContainer}>
                            <View style={styles.labelWrapper}><Text style={styles.inputLabel}>Last Name</Text></View>
                            <TextInput
                                style={styles.inputField}
                                placeholder="Enter Last Name"
                                value={lastName}
                                onChangeText={setLastName}
                            />
                        </View>
                        <View style={styles.inputContainer}>
                            <View style={styles.labelWrapper}><Text style={styles.inputLabel}>Email</Text></View>
                            <TextInput
                                style={styles.inputField}
                                placeholder="Enter Email"
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                            />
                        </View>

                        <View style={styles.phoneRow}>
                            <View style={[styles.inputContainer, { flex: 0.4 }]}>
                                <View style={styles.labelWrapper}><Text style={styles.inputLabel}>Code</Text></View>
                                <View style={styles.dropdownValue}>
                                    <Text style={styles.inputText}>+91</Text>
                                    <ChevronDown size={14} color="#94A3B8" />
                                </View>
                            </View>
                            <View style={[styles.inputContainer, { flex: 0.6 }]}>
                                <View style={styles.labelWrapper}><Text style={styles.inputLabel}>Mobile Number</Text></View>
                                <TextInput
                                    style={styles.inputField}
                                    placeholder="Mobile Number"
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                />
                            </View>
                        </View>

                        {additionalGuests.map((guest, index) => (
                            <View key={guest.id} style={{ marginTop: 20, borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 20 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                    <Text style={{ fontSize: 13, fontWeight: '700', color: '#64748B' }}>Guest {index + 2}</Text>
                                    <TouchableOpacity onPress={() => setAdditionalGuests(prev => prev.filter(g => g.id !== guest.id))}>
                                        <Text style={{ fontSize: 12, color: '#EF4444', fontWeight: '700' }}>Remove</Text>
                                    </TouchableOpacity>
                                </View>
                                <View style={[styles.inputContainer, { marginBottom: 16 }]}>
                                    <View style={styles.labelWrapper}><Text style={styles.inputLabel}>First Name</Text></View>
                                    <TextInput
                                        style={styles.inputField}
                                        placeholder="Enter First Name"
                                        value={guest.firstName}
                                        onChangeText={(text) => {
                                            const newGuests = [...additionalGuests];
                                            newGuests[index].firstName = text;
                                            setAdditionalGuests(newGuests);
                                        }}
                                    />
                                </View>
                                <View style={styles.inputContainer}>
                                    <View style={styles.labelWrapper}><Text style={styles.inputLabel}>Last Name</Text></View>
                                    <TextInput
                                        style={styles.inputField}
                                        placeholder="Enter Last Name"
                                        value={guest.lastName}
                                        onChangeText={(text) => {
                                            const newGuests = [...additionalGuests];
                                            newGuests[index].lastName = text;
                                            setAdditionalGuests(newGuests);
                                        }}
                                    />
                                </View>
                            </View>
                        ))}
                    </View>

                    <TouchableOpacity onPress={() => setAdditionalGuests([...additionalGuests, { id: Date.now(), firstName: '', lastName: '' }])}>
                        <Text style={styles.seeMoreLink}>Add Another Guest +</Text>
                    </TouchableOpacity>
                </View>

                {/* Trip Secure Section */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Make Trip Tension Free</Text>

                    <View style={styles.secureCardInner}>
                        {trip_protection.benefits.map((benefit, idx) => (
                            <View key={idx} style={styles.secureItem}>
                                <View style={[styles.secureIconBox, idx === 1 ? { backgroundColor: '#E0F2FE' } : idx === 2 ? { backgroundColor: '#F1F5F9' } : {}]}>
                                    <Star size={16} color={idx === 1 ? '#0EA5E9' : idx === 2 ? '#475569' : '#F59E0B'} />
                                </View>
                                <Text style={styles.secureText}>{benefit.text}</Text>
                            </View>
                        ))}
                        <TouchableOpacity>
                            <Text style={styles.seeMoreLinkSmall}>See Other Benefits</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.securePriceRow}>
                        <Text style={styles.securePriceText}><Text style={{ fontWeight: '900', color: '#000' }}>{price_summary.currency}{trip_protection.price}</Text> Per Person Per Night</Text>
                        <Text style={styles.gstText}>{trip_protection.tax_percentage}% GST Included</Text>
                    </View>

                    <View style={styles.secureSelection}>
                        <TouchableOpacity
                            style={styles.secureOption}
                            onPress={() => setHasTripProtection(true)}
                        >
                            <View style={hasTripProtection ? styles.radioActive : styles.radioInactive}>
                                {hasTripProtection && <View style={styles.radioInner} />}
                            </View>
                            <Text style={styles.optionText}><Text style={{ fontWeight: '800' }}>Yes</Text>, Secure My Trip</Text>
                        </TouchableOpacity>
                        <View style={styles.optionDivider} />
                        <TouchableOpacity
                            style={styles.secureOption}
                            onPress={() => setHasTripProtection(false)}
                        >
                            <View style={!hasTripProtection ? styles.radioActive : styles.radioInactive}>
                                {!hasTripProtection && <View style={styles.radioInner} />}
                            </View>
                            <Text style={styles.optionText}><Text style={{ fontWeight: '800' }}>No</Text>, I Will Proceed Without Trip Secure.</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.payBtn, isBookingLoading && { opacity: 0.7 }]}
                    onPress={handleConfirmBooking}
                    disabled={isBookingLoading}
                >
                    {isBookingLoading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Text style={styles.payBtnText}>Confirm Booking & Pay {price_summary.currency}{price_summary.total_amount}</Text>
                    )}
                </TouchableOpacity>

            </ScrollView>
        </View>

    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 15,
        backgroundColor: '#fff',
    },
    headerBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    scrollContent: {
        padding: 20,
        gap: 15,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    summaryRow: {
        flexDirection: 'row',
        gap: 15,
    },
    thumbnailWrapper: {
        position: 'relative',
    },
    thumbnail: {
        width: 100,
        height: 100,
        borderRadius: 16,
    },
    ratingLabel: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        flexDirection: 'row',
    },
    summaryInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    certifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        marginBottom: 4,
    },
    badgeIcon: {
        width: 14,
        height: 14,
    },
    certifiedText: {
        fontSize: 10,
        fontWeight: '700',
        color: Colors.primary,
    },
    hotelName: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 2,
    },
    hotelArea: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
        marginBottom: 8,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    ratingPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF3C7',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        gap: 4,
    },
    ratingValue: {
        fontSize: 10,
        fontWeight: '800',
        color: '#F59E0B',
    },
    ratingCountText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: '#F1F5F9',
        marginVertical: 20,
    },
    dateSection: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        paddingVertical: 12,
        borderRadius: 16,
    },
    dateCol: {
        flex: 1,
    },
    dateLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
        marginBottom: 4,
    },
    dateValue: {
        fontSize: 15,
        fontWeight: '800',
        color: '#0D1B34',
    },
    nightIndicator: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 0.8,
    },
    indicatorLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#FEE2E2',
    },
    indicatorPill: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#FB7185',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    indicatorPillText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#ED3F5E',
    },
    guestsPill: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#FEE2E2',
        padding: 15,
        borderRadius: 16,
        gap: 5,
    },
    guestsLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
    },
    guestsValue: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0D1B34',
    },
    roomTypeTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 15,
    },
    bulletRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 8,
    },
    solidDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#334155',
    },
    bulletText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
    },
    breakfastCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#FEE2E2',
        padding: 15,
        borderRadius: 16,
        marginTop: 15,
        marginBottom: 15,
    },
    bkText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D1B34',
    },
    bkCheck: {
        width: 22,
        height: 22,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#F87171',
        backgroundColor: '#FFF1F2',
    },
    seeMoreLink: {
        fontSize: 13,
        color: '#3B82F6',
        fontWeight: '700',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 20,
    },
    policyGrid: {
        gap: 15,
        marginBottom: 15,
    },
    policyItem: {
        flexDirection: 'row',
        gap: 12,
    },
    redDotWrapper: {
        paddingTop: 4,
    },
    redDotOuter: {
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    redDotInner: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#ED3F5E',
    },
    pText: {
        flex: 1,
        fontSize: 13,
        color: '#334155',
        lineHeight: 18,
        fontWeight: '600',
    },
    boldTime: {
        fontWeight: '800',
        color: '#0D1B34',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    linkRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    linkTextBlue: {
        fontSize: 12,
        color: '#3B82F6',
        fontWeight: '700',
    },
    priceDetailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    priceLabel: {
        fontSize: 14,
        color: '#334155',
        fontWeight: '600',
    },
    mutedTextSmall: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    priceValueBold: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0D1B34',
    },
    promotionLabel: {
        fontSize: 14,
        color: '#22C55E',
        fontWeight: '600',
    },
    promotionValue: {
        fontSize: 14,
        color: '#22C55E',
        fontWeight: '800',
    },
    dottedDivider: {
        height: 1,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        borderStyle: 'dashed',
        marginVertical: 15,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 5,
    },
    totalLabelText: {
        fontSize: 16,
        fontWeight: '800',
        color: '#0D1B34',
    },
    totalValueText: {
        fontSize: 18,
        fontWeight: '900',
        color: '#000',
    },
    couponInputWrapper: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#FEE2E2',
        borderRadius: 12,
        padding: 15,
        marginBottom: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    couponInput: {
        flex: 1,
        fontSize: 14,
        color: '#0D1B34',
        fontWeight: '600',
    },
    manualApplyBtn: {
        marginLeft: 10,
    },
    manualApplyText: {
        color: '#3B82F6',
        fontWeight: '800',
    },
    couponList: {
        gap: 12,
    },
    couponCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#FEE2E2',
        borderRadius: 16,
        padding: 12,
    },
    couponIconBox: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    couponMain: {
        flex: 1,
    },
    couponTitleText: {
        fontSize: 15,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 2,
    },
    couponDescText: {
        fontSize: 11,
        color: '#64748B',
        lineHeight: 14,
        fontWeight: '600',
    },
    couponRight: {
        alignItems: 'flex-end',
        gap: 6,
    },
    offLabelText: {
        fontSize: 13,
        fontWeight: '800',
        color: '#FB7185',
    },
    applyBtn: {
        backgroundColor: '#FFF1F2',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 6,
    },
    applyText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#ED3F5E',
    },
    formGroup: {
        gap: 20,
        marginBottom: 15,
    },
    inputContainer: {
        height: 54,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        borderRadius: 12,
        justifyContent: 'center',
        paddingHorizontal: 15,
        position: 'relative',
    },
    labelWrapper: {
        position: 'absolute',
        top: -8,
        left: 12,
        backgroundColor: '#fff',
        paddingHorizontal: 4,
    },
    inputLabel: {
        fontSize: 10,
        color: '#FB7185',
        fontWeight: '700',
    },
    inputField: {
        fontSize: 14,
        color: '#0D1B34',
        fontWeight: '600',
    },
    phoneRow: {
        flexDirection: 'row',
        gap: 12,
    },
    dropdownValue: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    inputText: {
        fontSize: 14,
        color: '#0D1B34',
        fontWeight: '600',
    },
    secureCardInner: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        marginBottom: 15,
    },
    secureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 10,
    },
    secureIconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#FFFBEB',
        justifyContent: 'center',
        alignItems: 'center',
    },
    secureText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#334155',
    },
    seeMoreLinkSmall: {
        fontSize: 11,
        color: '#3B82F6',
        fontWeight: '700',
    },
    securePriceRow: {
        marginBottom: 15,
    },
    securePriceText: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '600',
    },
    gstText: {
        fontSize: 10,
        color: '#CBD5E1',
        fontWeight: '500',
    },
    secureSelection: {
        borderWidth: 1,
        borderColor: '#FEE2E2',
        borderRadius: 16,
        overflow: 'hidden',
    },
    secureOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
        gap: 10,
    },
    optionDivider: {
        height: 1,
        backgroundColor: '#FEE2E2',
    },
    radioActive: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: '#ED3F5E',
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioInner: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#ED3F5E',
    },
    radioInactive: {
        width: 14,
        height: 14,
        borderRadius: 7,
        borderWidth: 1,
        borderColor: '#CBD5E1',
    },
    optionText: {
        fontSize: 11,
        color: '#64748B',
        fontWeight: '600',
    },
    payBtn: {
        backgroundColor: '#F43F5E',
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 30,
    },
    payBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FAF7F2',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    errorText: {
        fontSize: 16,
        color: '#EF4444',
        textAlign: 'center',
        marginBottom: 16,
        fontWeight: '600',
    },
    retryBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
    },
    removeCouponText: {
        fontSize: 12,
        color: '#EF4444',
        fontWeight: '700',
        marginLeft: 10,
    },
    discountValueText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#22C55E',
    },
    labelWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
});
