import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Calendar, MapPin, Minus, Plus, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface ChildAge {
    id: number;
    age: string;
}

export default function SearchScreen() {
    const router = useRouter();
    const [location, setLocation] = useState('');
    const [checkIn, setCheckIn] = useState('Oct 24, 2023');
    const [checkOut, setCheckOut] = useState('Oct 27, 2023');

    const [rooms, setRooms] = useState(1);
    const [adults, setAdults] = useState(2);
    const [children, setChildren] = useState<ChildAge[]>([]);

    const addChild = () => {
        setChildren([...children, { id: Date.now(), age: '5' }]);
    };

    const removeChild = (id: number) => {
        setChildren(children.filter(c => c.id !== id));
    };

    const updateChildAge = (id: number, age: string) => {
        setChildren(children.map(c => c.id === id ? { ...c, age } : c));
    };

    const handleSearch = () => {
        // Navigate to results
        router.push({
            pathname: '/search-results',
            params: { location, rooms, adults, childrenCount: children.length }
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
                    <X size={24} color={Colors.light.text} />
                </TouchableOpacity>
                <Text style={styles.title}>Search Hotels</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Location - U06 */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Location</Text>
                    <View style={styles.inputWrapper}>
                        <MapPin size={20} color={Colors.primary} style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Where are you going?"
                            value={location}
                            onChangeText={setLocation}
                        />
                    </View>
                </View>

                {/* Dates - U07 */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Dates</Text>
                    <View style={styles.dateRow}>
                        <TouchableOpacity style={styles.dateInput}>
                            <Calendar size={18} color={Colors.primary} style={styles.inputIcon} />
                            <View>
                                <Text style={styles.dateSubLabel}>Check-in</Text>
                                <Text style={styles.dateValue}>{checkIn}</Text>
                            </View>
                        </TouchableOpacity>
                        <View style={styles.dateDivider} />
                        <TouchableOpacity style={styles.dateInput}>
                            <Calendar size={18} color={Colors.primary} style={styles.inputIcon} />
                            <View>
                                <Text style={styles.dateSubLabel}>Check-out</Text>
                                <Text style={styles.dateValue}>{checkOut}</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Rooms & Guests - U08, U09, U10 */}
                <View style={styles.section}>
                    <Text style={styles.sectionLabel}>Rooms & Guests</Text>

                    {/* Rooms */}
                    <View style={styles.counterRow}>
                        <View>
                            <Text style={styles.counterLabel}>Rooms</Text>
                            <Text style={styles.counterSub}>Based on specifications</Text>
                        </View>
                        <View style={styles.counterActions}>
                            <TouchableOpacity
                                onPress={() => setRooms(Math.max(1, rooms - 1))}
                                style={styles.counterBtn}
                            >
                                <Minus size={18} color={Colors.primary} />
                            </TouchableOpacity>
                            <Text style={styles.counterValue}>{rooms}</Text>
                            <TouchableOpacity
                                onPress={() => setRooms(rooms + 1)}
                                style={styles.counterBtn}
                            >
                                <Plus size={18} color={Colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Adults */}
                    <View style={styles.counterRow}>
                        <View>
                            <Text style={styles.counterLabel}>Adults</Text>
                            <Text style={styles.counterSub}>Above 12 years</Text>
                        </View>
                        <View style={styles.counterActions}>
                            <TouchableOpacity
                                onPress={() => setAdults(Math.max(1, adults - 1))}
                                style={styles.counterBtn}
                            >
                                <Minus size={18} color={Colors.primary} />
                            </TouchableOpacity>
                            <Text style={styles.counterValue}>{adults}</Text>
                            <TouchableOpacity
                                onPress={() => setAdults(adults + 1)}
                                style={styles.counterBtn}
                            >
                                <Plus size={18} color={Colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Children - U10 */}
                    <View style={styles.counterRow}>
                        <View>
                            <Text style={styles.counterLabel}>Children</Text>
                            <Text style={styles.counterSub}>0 - 12 years</Text>
                        </View>
                        <View style={styles.counterActions}>
                            <TouchableOpacity
                                onPress={() => children.length > 0 && removeChild(children[children.length - 1].id)}
                                style={styles.counterBtn}
                            >
                                <Minus size={18} color={Colors.primary} />
                            </TouchableOpacity>
                            <Text style={styles.counterValue}>{children.length}</Text>
                            <TouchableOpacity
                                onPress={addChild}
                                style={styles.counterBtn}
                            >
                                <Plus size={18} color={Colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Child Age Inputs - U10 component */}
                    {children.length > 0 && (
                        <View style={styles.childAgesContainer}>
                            <Text style={styles.childAgeTitle}>Specify ages for children:</Text>
                            <View style={styles.childAgeGrid}>
                                {children.map((child, index) => (
                                    <View key={child.id} style={styles.childAgeItem}>
                                        <Text style={styles.childAgeLabel}>Child {index + 1}</Text>
                                        <TextInput
                                            style={styles.childAgeInput}
                                            keyboardType="number-pad"
                                            value={child.age}
                                            onChangeText={(val) => updateChildAge(child.id, val)}
                                            placeholder="Age"
                                        />
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* Search Button - U11 */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                    <LinearGradient
                        colors={[Colors.primary, '#4f46e5']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={styles.searchBtnGradient}
                    >
                        <Text style={styles.searchBtnText}>Search Now</Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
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
        paddingHorizontal: 20,
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: Colors.light.border,
    },
    closeButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.light.surface,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.light.text,
    },
    content: {
        flex: 1,
        padding: 24,
    },
    section: {
        marginBottom: 32,
    },
    sectionLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginBottom: 16,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.light.surface,
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: Colors.light.border,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: Colors.light.text,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.light.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: Colors.light.border,
        padding: 4,
    },
    dateInput: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    dateDivider: {
        width: 1,
        height: 30,
        backgroundColor: Colors.light.border,
    },
    dateSubLabel: {
        fontSize: 10,
        color: Colors.light.textMuted,
        marginBottom: 2,
    },
    dateValue: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.light.text,
    },
    counterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        backgroundColor: Colors.light.surface,
        padding: 16,
        borderRadius: 16,
    },
    counterLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.light.text,
    },
    counterSub: {
        fontSize: 11,
        color: Colors.light.textMuted,
        marginTop: 2,
    },
    counterActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    counterBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Colors.light.border,
    },
    counterValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.light.text,
        marginHorizontal: 16,
        minWidth: 20,
        textAlign: 'center',
    },
    childAgesContainer: {
        marginTop: 8,
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 16,
    },
    childAgeTitle: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.light.textMuted,
        marginBottom: 12,
    },
    childAgeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    childAgeItem: {
        width: '30%',
    },
    childAgeLabel: {
        fontSize: 10,
        color: Colors.light.textMuted,
        marginBottom: 4,
    },
    childAgeInput: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: Colors.light.border,
        borderRadius: 8,
        height: 40,
        textAlign: 'center',
        fontSize: 14,
        fontWeight: 'bold',
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 24,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: Colors.light.border,
    },
    searchButton: {
        borderRadius: 16,
        overflow: 'hidden',
    },
    searchBtnGradient: {
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },
    searchBtnText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
});
