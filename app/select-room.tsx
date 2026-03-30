import { Colors } from '@/constants/theme';
import { RoomConfig, useSearch } from '@/context/SearchContext';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-react-native';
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

const Counter = ({ value, onIncrement, onDecrement }: { value: number; onIncrement: () => void; onDecrement: () => void }) => (
    <View style={styles.counterContainer}>
        <TouchableOpacity onPress={onDecrement} style={styles.counterBtn}>
            <Minus size={18} color="#FF5A5F" />
        </TouchableOpacity>
        <Text style={styles.counterValue}>{value.toString().padStart(2, '0')}</Text>
        <TouchableOpacity onPress={onIncrement} style={styles.counterBtn}>
            <Plus size={18} color="#FF5A5F" />
        </TouchableOpacity>
    </View>
);

export default function SelectRoomScreen() {
    const router = useRouter();
    const { from } = useLocalSearchParams();
    const { location, checkIn, checkOut, setRooms, rooms: ctxRooms } = useSearch();
    const [tab, setTab] = useState('Daily');
    const [rooms, setLocalRooms] = useState<RoomConfig[]>(ctxRooms);

    const updateRoom = (id: number, field: keyof RoomConfig, value: number) => {
        setLocalRooms(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const addRoom = () => {
        const newId = rooms.length > 0 ? Math.max(...rooms.map(r => r.id)) + 1 : 1;
        setLocalRooms([...rooms, { id: newId, adults: 2, children: 0, infants: 0 }]);
    };

    const removeRoom = (id: number) => {
        if (rooms.length > 1) {
            setLocalRooms(prev => prev.filter(r => r.id !== id));
        }
    };

    const handleSearch = () => {
        setRooms(rooms);
        router.back();
    };

    const formatDateRange = () => {
        if (!checkIn || !checkOut) return 'Select Dates';
        const dlnIn = new Date(checkIn).getDate();
        const dlnOut = new Date(checkOut).getDate();
        const month = new Date(checkIn).toLocaleString('default', { month: 'short' });
        return `${dlnIn}-${dlnOut} ${month}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={20} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Select Room & Guest</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Tabs */}
            <View style={styles.tabContainer}>
                <View style={styles.tabTrack}>
                    <TouchableOpacity
                        onPress={() => setTab('Daily')}
                        style={[styles.tabBtn, tab === 'Daily' && styles.tabBtnActive]}
                    >
                        <Text style={[styles.tabText, tab === 'Daily' && styles.tabTextActive]}>Daily</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => setTab('Hourly')}
                        style={[styles.tabBtn, tab === 'Hourly' && styles.tabBtnActive]}
                    >
                        <Text style={[styles.tabText, tab === 'Hourly' && styles.tabTextActive]}>Hourly</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Place Card */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>Place</Text>
                    <Text style={styles.infoValue}>{location || 'Not Selected'}</Text>
                </View>

                {/* When Card */}
                <View style={styles.infoCard}>
                    <Text style={styles.infoLabel}>When</Text>
                    <Text style={styles.infoValue}>{formatDateRange()}</Text>
                </View>

                {/* Room Cards */}
                {rooms.map((room, index) => (
                    <View key={room.id} style={styles.roomCard}>
                        <View style={styles.roomCardHeader}>
                            <Text style={styles.roomTitle}>Room {index + 1}</Text>
                            {rooms.length > 1 && (
                                <TouchableOpacity onPress={() => removeRoom(room.id)} style={styles.deleteBtn}>
                                    <Trash2 size={18} color="#94A3B8" />
                                </TouchableOpacity>
                            )}
                        </View>

                        <View style={styles.guestRow}>
                            <View>
                                <Text style={styles.guestTitle}>Adults</Text>
                                <Text style={styles.guestSub}>Age 13 Or Above</Text>
                            </View>
                            <Counter
                                value={room.adults}
                                onIncrement={() => updateRoom(room.id, 'adults', room.adults + 1)}
                                onDecrement={() => updateRoom(room.id, 'adults', Math.max(1, room.adults - 1))}
                            />
                        </View>

                        <View style={styles.guestRow}>
                            <View>
                                <Text style={styles.guestTitle}>Children</Text>
                                <Text style={styles.guestSub}>Ages 2 - 12</Text>
                            </View>
                            <Counter
                                value={room.children}
                                onIncrement={() => updateRoom(room.id, 'children', room.children + 1)}
                                onDecrement={() => updateRoom(room.id, 'children', Math.max(0, room.children - 1))}
                            />
                        </View>

                        <View style={styles.guestRow}>
                            <View>
                                <Text style={styles.guestTitle}>Infants</Text>
                                <Text style={styles.guestSub}>Under 2</Text>
                            </View>
                            <Counter
                                value={room.infants}
                                onIncrement={() => updateRoom(room.id, 'infants', room.infants + 1)}
                                onDecrement={() => updateRoom(room.id, 'infants', Math.max(0, room.infants - 1))}
                            />
                        </View>
                    </View>
                ))}

                <TouchableOpacity style={styles.addRoomBtn} onPress={addRoom}>
                    <Text style={styles.addRoomText}>+ Add Room</Text>
                </TouchableOpacity>

                {/* Action Button */}
                <TouchableOpacity style={styles.searchBtnWrapper} onPress={handleSearch}>
                    <LinearGradient
                        colors={[Colors.primary, '#E11D48']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.searchBtn}
                    >
                        <Text style={styles.searchBtnText}>{from === 'hotel-details' ? 'Apply' : 'Submit Selection'}</Text>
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
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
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
    roomCard: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 24,
        marginBottom: 20,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    roomCardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    roomTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0D1B34',
    },
    deleteBtn: {
        padding: 4,
    },
    guestRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FAFC',
    },
    guestTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 4,
    },
    guestSub: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    counterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF1F2',
        borderRadius: 100,
        padding: 4,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    counterBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    counterValue: {
        width: 40,
        textAlign: 'center',
        fontSize: 16,
        fontWeight: '800',
        color: '#FF5A5F',
    },
    addRoomBtn: {
        alignItems: 'center',
        marginBottom: 40,
    },
    addRoomText: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.primary,
    },
    searchBtnWrapper: {
        width: '100%',
    },
    searchBtn: {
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
    searchBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
