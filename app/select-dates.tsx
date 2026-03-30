import { Colors } from '@/constants/theme';
import { useSearch } from '@/context/SearchContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useState } from 'react';
import {
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export default function SelectDatesScreen() {
    const router = useRouter();
    const { from } = useLocalSearchParams();
    const { location, setDates, checkIn: ctxIn, checkOut: ctxOut, totalAdults, totalChildren, totalRooms } = useSearch();
    const [tab, setTab] = useState('Daily');
    const [hourlyStep, setHourlyStep] = useState<'date' | 'hours'>('date');

    // Hourly specific states
    const [selectedHourOption, setSelectedHourOption] = useState('6');
    const [selectedSlot, setSelectedSlot] = useState('10.00 AM - 3.00 PM');

    // Dynamic Calendar Logic
    const [viewDate, setViewDate] = useState(new Date(2026, 2, 1)); // Default to March 2026 for consistency with API
    const [selectedIn, setSelectedIn] = useState<string | null>(ctxIn || null);
    const [selectedOut, setSelectedOut] = useState<string | null>(ctxOut || null);

    const changeMonth = (offset: number) => {
        const next = new Date(viewDate);
        next.setMonth(next.getMonth() + offset);
        setViewDate(next);
    };

    const handleDayPress = (day: number) => {
        const year = viewDate.getFullYear();
        const month = (viewDate.getMonth() + 1).toString().padStart(2, '0');
        const dayStr = day.toString().padStart(2, '0');
        const dateStr = `${year}-${month}-${dayStr}`;

        if (tab === 'Hourly') {
            setSelectedIn(dateStr);
            setSelectedOut(dateStr);
            return;
        }

        if (!selectedIn || (selectedIn && selectedOut)) {
            setSelectedIn(dateStr);
            setSelectedOut(null);
        } else if (dateStr > selectedIn) {
            setSelectedOut(dateStr);
        } else {
            setSelectedIn(dateStr);
        }
    };

    const handleNext = () => {
        if (tab === 'Hourly' && hourlyStep === 'date') {
            setHourlyStep('hours');
            return;
        }

        if (selectedIn && selectedOut) {
            setDates(selectedIn, selectedOut);
            if (from === 'hotel-details') {
                router.replace({ pathname: '/select-room', params: { from: 'hotel-details' } });
            } else {
                router.back();
            }
        }
    };

    const getDaysInMonth = (date: Date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOffset = (date: Date) => {
        const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
        return day === 0 ? 6 : day - 1; // Adjust for Mo-Su starting week
    };

    const daysCount = getDaysInMonth(viewDate);
    const offset = getFirstDayOffset(viewDate);

    const nightCount = selectedIn && selectedOut
        ? Math.round((new Date(selectedOut).getTime() - new Date(selectedIn).getTime()) / (1000 * 60 * 60 * 24))
        : 0;

    const formatDateDisplay = (dateStr: string | null) => {
        if (!dateStr) return '-';
        const [y, m, d] = dateStr.split('-');
        const date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
        return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }).toUpperCase();
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header / Tabs */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>

                <Text style={styles.headerTitle}>Select Dates</Text>

                <View style={{ width: 40 }} />
            </View>


            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

                {/* Main Content: Calendar or Hourly Steps */}
                {tab === 'Daily' || (tab === 'Hourly' && hourlyStep === 'date') ? (
                    <View style={styles.calendarCard}>
                        <View style={styles.calHeader}>
                            <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.calNavBtn}>
                                <ChevronLeft size={20} color="#0D1B34" />
                            </TouchableOpacity>
                            <Text style={styles.monthTitle}>{viewDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</Text>
                            <TouchableOpacity onPress={() => changeMonth(1)} style={styles.calNavBtn}>
                                <ChevronRight size={20} color="#0D1B34" />
                            </TouchableOpacity>
                        </View>

                        {/* Day Names */}
                        <View style={styles.dayNamesRow}>
                            {DAYS.map(d => <Text key={d} style={styles.dayName}>{d}</Text>)}
                        </View>

                        {/* Days Grid */}
                        <View style={styles.daysGrid}>
                            {Array.from({ length: offset }).map((_, i) => (
                                <View key={`offset-${i}`} style={styles.dayCell} />
                            ))}
                            {Array.from({ length: daysCount }, (_, i) => i + 1).map((day) => {
                                const year = viewDate.getFullYear();
                                const mStr = (viewDate.getMonth() + 1).toString().padStart(2, '0');
                                const dStr = day.toString().padStart(2, '0');
                                const dateStr = `${year}-${mStr}-${dStr}`;

                                const isStart = selectedIn === dateStr;
                                const isEnd = selectedOut === dateStr;
                                const isRange = selectedIn && selectedOut && dateStr > selectedIn && dateStr < selectedOut;

                                return (
                                    <View
                                        key={day}
                                        style={[
                                            styles.dayCell,
                                            isRange ? styles.dayCellRange : {},
                                            (isStart && selectedOut && selectedIn !== selectedOut) ? { borderTopLeftRadius: 18, borderBottomLeftRadius: 18, backgroundColor: '#FFF1F2' } : {},
                                            (isEnd && selectedOut && selectedIn !== selectedOut) ? { borderTopRightRadius: 18, borderBottomRightRadius: 18, backgroundColor: '#FFF1F2' } : {}
                                        ]}
                                    >
                                        <TouchableOpacity
                                            onPress={() => handleDayPress(day)}
                                            style={[
                                                styles.dayCircle,
                                                (isStart || isEnd) ? styles.daySelectedStart : {}
                                            ]}
                                        >
                                            <Text style={[
                                                styles.dayText,
                                                (isStart || isEnd) ? styles.dayTextActive : {},
                                                isRange ? { color: Colors.primary } : {}
                                            ]}>
                                                {day}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                );
                            })}
                        </View>
                    </View>
                ) : (
                    /* Hourly - Choose Hours Step (Image 2) */
                    <View style={styles.hourlyOptionsCard}>
                        <Text style={styles.hourlySectionTitle}>Choose hours</Text>
                        <View style={styles.hourOptionsRow}>
                            {['3', '6', '9'].map((opt) => (
                                <TouchableOpacity
                                    key={opt}
                                    onPress={() => setSelectedHourOption(opt)}
                                    style={[
                                        styles.hourOptBtn,
                                        selectedHourOption === opt && styles.hourOptBtnActive
                                    ]}
                                >
                                    <View style={[styles.hourOptCircle, selectedHourOption === opt && styles.hourOptCircleActive]}>
                                        <Text style={[styles.hourOptValue, selectedHourOption === opt && styles.hourOptValueActive]}>{opt}</Text>
                                    </View>
                                    <Text style={[styles.hourOptLabel, selectedHourOption === opt && styles.hourOptLabelActive]}>Hours</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={[styles.hourlySectionTitle, { marginTop: 30 }]}>Pick your time slot</Text>
                        <TouchableOpacity style={styles.slotDropdown}>
                            <Text style={styles.slotText}>{selectedSlot}</Text>
                            <ChevronRight size={20} color="#0D1B34" style={{ transform: [{ rotate: '90deg' }] }} />
                        </TouchableOpacity>
                    </View>
                )}

                {/* Summary View - Only for Daily */}
                {tab === 'Daily' && (
                    <View style={styles.summaryCard}>
                        <View style={styles.summaryCol}>
                            <Text style={styles.summaryLabel}>Check-In Date</Text>
                            <Text style={styles.summaryValue}>{formatDateDisplay(selectedIn)}</Text>
                        </View>
                        <View style={styles.nightBadgeWrapper}>
                            <View style={styles.nightBadge}>
                                <Text style={styles.nightText}>{nightCount} Night{nightCount !== 1 ? 's' : ''}</Text>
                            </View>
                            <View style={styles.badgeLine} />
                        </View>
                        <View style={styles.summaryCol}>
                            <Text style={styles.summaryLabel}>Check-Out Date</Text>
                            <Text style={styles.summaryValue}>{formatDateDisplay(selectedOut)}</Text>
                        </View>
                    </View>
                )}

                {/* Action Button */}
                <TouchableOpacity
                    style={[styles.nextBtnWrapper, (!selectedIn || !selectedOut) ? { opacity: 0.5 } : {}]}
                    onPress={handleNext}
                    disabled={!selectedIn || !selectedOut}
                >
                    <LinearGradient
                        colors={[Colors.primary, '#E11D48']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.nextBtn}
                    >
                        <Text style={styles.nextBtnText}>{tab === 'Hourly' ? 'Apply' : 'Next'}</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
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
    tabContainer: {
        paddingHorizontal: 24,
        marginBottom: 20,
    },
    tabTrack: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        borderRadius: 100,
        padding: 4,
    },
    tabBtn: {
        flex: 1,
        height: 44,
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tabBtnActive: {
        backgroundColor: '#fff',
    },
    tabText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#94A3B8',
    },
    tabTextActive: {
        color: Colors.primary,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingTop: 10,
    },
    tabTrackCompact: {
        flexDirection: 'row',
        backgroundColor: '#F1F5F9',
        borderRadius: 100,
        padding: 4,
        flex: 1,
        marginHorizontal: 15,
    },
    tabBtnCompact: {
        flex: 1,
        height: 36,
        borderRadius: 100,
        justifyContent: 'center',
        alignItems: 'center',
    },
    tabBtnActiveCompact: {
        backgroundColor: '#fff',
    },
    tabTextCompact: {
        fontSize: 14,
        fontWeight: '600',
        color: '#94A3B8',
    },
    tabTextActiveCompact: {
        color: Colors.primary,
    },
    hourlyHeader: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        paddingVertical: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    headerCol: {
        flex: 1,
        alignItems: 'center',
    },
    headerLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
        marginBottom: 8,
    },
    headerValueRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerDay: {
        fontSize: 28,
        fontWeight: '800',
        color: '#0D1B34',
        marginRight: 6,
    },
    headerMonthCol: {
        justifyContent: 'center',
    },
    headerMonth: {
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8',
    },
    headerTime: {
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8',
    },
    headerIndicator: {
        width: '60%',
        height: 3,
        borderRadius: 2,
        marginTop: 10,
    },
    vertDivider: {
        width: 1,
        height: 40,
        backgroundColor: '#F1F5F9',
        marginHorizontal: 5,
    },
    guestIconItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    guestIconText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D1B34',
        marginLeft: 4,
    },
    calNavBtn: {
        padding: 10,
    },
    hourlyOptionsCard: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 24,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 4,
    },
    hourlySectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
        marginBottom: 20,
    },
    hourOptionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    hourOptBtn: {
        flex: 1,
        height: 110,
        backgroundColor: '#fff',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginHorizontal: 5,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    hourOptBtnActive: {
        borderColor: Colors.primary,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 5,
    },
    hourOptCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    hourOptCircleActive: {
        backgroundColor: '#FFF1F2',
    },
    hourOptValue: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0D1B34',
    },
    hourOptValueActive: {
        color: Colors.primary,
    },
    hourOptLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: '#94A3B8',
    },
    hourOptLabelActive: {
        color: Colors.primary,
    },
    slotDropdown: {
        height: 60,
        backgroundColor: '#fff',
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    slotText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0D1B34',
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    infoLabel: {
        color: '#FF5A5F',
        fontSize: 14,
        fontWeight: '500',
    },
    infoValue: {
        color: '#0D1B34',
        fontSize: 16,
        fontWeight: '700',
    },
    calendarCard: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 24,
        paddingBottom: 30,
        marginBottom: 20,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    calHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    monthTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
    },
    dayNamesRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
    },
    dayName: {
        width: '14.28%',
        textAlign: 'center',
        fontSize: 13,
        fontWeight: '600',
        color: '#94A3B8',
    },
    daysGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    dayCell: {
        width: '14.28%',
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    dayCellRange: {
        backgroundColor: '#FFF1F2',
    },
    dayCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    daySelectedStart: {
        backgroundColor: Colors.primary,
    },
    dayText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
    },
    dayTextActive: {
        color: '#fff',
    },
    summaryCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 30,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    summaryCol: {
        flex: 1,
    },
    summaryLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '700',
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0D1B34',
    },
    nightBadgeWrapper: {
        alignItems: 'center',
        paddingHorizontal: 15,
        position: 'relative',
    },
    badgeLine: {
        width: 40,
        height: 1,
        backgroundColor: '#E2E8F0',
        position: 'absolute',
        top: 10,
        zIndex: -1,
    },
    nightBadge: {
        backgroundColor: '#FAF7F2',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    nightText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#FF5A5F',
    },
    nextBtnWrapper: {
        width: '100%',
    },
    nextBtn: {
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 8,
    },
    nextBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
