import { Colors } from '@/constants/theme';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Calendar as CalendarIcon,
    ChevronDown,
    Plus,
    X
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    Dimensions,
    KeyboardAvoidingView,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 60) / 2;

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80';

interface Member {
    id: string;
    name: string;
    dob: string;
    gender: string;
    age: string;
    nationality: string;
    relationship: string;
    photo: string;
}

export default function CoTravelersScreen() {
    const router = useRouter();
    const [members, setMembers] = useState<Member[]>([
        {
            id: '1',
            name: 'John Doe',
            dob: '1998-05-15',
            gender: 'M',
            age: '25 Y',
            nationality: 'Indian',
            relationship: 'Self',
            photo: DEFAULT_AVATAR,
        },
        {
            id: '2',
            name: 'John Doe',
            dob: '1998-05-15',
            gender: 'M',
            age: '25 Y',
            nationality: 'Indian',
            relationship: 'Self',
            photo: DEFAULT_AVATAR,
        },
        {
            id: '3',
            name: 'John Doe',
            dob: '1998-05-15',
            gender: 'M',
            age: '25 Y',
            nationality: 'Indian',
            relationship: 'Self',
            photo: DEFAULT_AVATAR,
        }
    ]);

    const [isModalVisible, setModalVisible] = useState(false);
    const [newName, setNewName] = useState('');
    const [newDob, setNewDob] = useState('');
    const [newGender, setNewGender] = useState('Male');
    const [newNationality, setNewNationality] = useState('Indian');
    const [newRelationship, setNewRelationship] = useState('Friend');

    useEffect(() => {
        loadMembers();
    }, []);

    const loadMembers = async () => {
        try {
            const saved = await AsyncStorage.getItem('co_travelers');
            if (saved) {
                setMembers(JSON.parse(saved));
            }
        } catch (e) {
            console.error('Failed to load members');
        }
    };

    const saveMembers = async (updated: Member[]) => {
        try {
            await AsyncStorage.setItem('co_travelers', JSON.stringify(updated));
        } catch (e) {
            console.error('Failed to save members');
        }
    };

    const handleAddMember = async () => {
        if (newName.trim()) {
            const dobDate = new Date(newDob || '1998-01-01');
            const age = new Date().getFullYear() - dobDate.getFullYear();

            const newMember: Member = {
                id: Date.now().toString(),
                name: newName,
                dob: newDob,
                gender: newGender[0],
                age: `${age} Y`,
                nationality: newNationality,
                relationship: newRelationship,
                photo: DEFAULT_AVATAR,
            };

            const updated = [...members, newMember];
            setMembers(updated);
            await saveMembers(updated);

            // Reset and close
            setNewName('');
            setNewDob('');
            setModalVisible(false);
        }
    };

    const renderMember = ({ item }: { item: Member | null }) => {
        if (!item) {
            return (
                <TouchableOpacity style={styles.addCard} onPress={() => setModalVisible(true)}>
                    <View style={styles.plusCircle}>
                        <Plus size={30} color={Colors.primary} />
                    </View>
                    <Text style={styles.addText}>Add</Text>
                </TouchableOpacity>
            );
        }

        return (
            <View style={styles.memberCard}>
                <Image source={{ uri: item.photo }} style={styles.memberPhoto} />
                <Text style={styles.memberName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.memberMeta}>{item.age} | {item.gender}</Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Top Illustration */}
                <View style={styles.illustrationSection}>
                    <Image source={require('../assets/images/Group 1437254303.png')} style={styles.illustration} contentFit="contain" />
                    <Text style={styles.title}>Add Members</Text>
                </View>

                {/* Grid List */}
                <View style={styles.gridContainer}>
                    {/* We use a simple View loop for grid since FlatList inside ScrollView is tricky without fixed height */}
                    <View style={styles.grid}>
                        {/* Add Card */}
                        {renderMember({ item: null })}
                        {/* Members */}
                        {members.map(m => (
                            <View key={m.id}>
                                {renderMember({ item: m })}
                            </View>
                        ))}
                    </View>
                </View>
            </ScrollView>

            {/* Add New Member Modal */}
            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={styles.modalContainer}
                    >
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <View>
                                    <Text style={styles.modalTitle}>Add New Member</Text>
                                    <Text style={styles.modalSub}>Enter New Member's Details Currectly</Text>
                                </View>
                                <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                                    <X size={20} color="#000" />
                                </TouchableOpacity>
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false}>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Name</Text>
                                    <TextInput
                                        style={styles.textInput}
                                        placeholder="Enter Name"
                                        value={newName}
                                        onChangeText={setNewName}
                                    />
                                </View>

                                <View style={styles.inputGroup}>
                                    <Text style={styles.inputLabel}>Date Of Birth</Text>
                                    <View style={styles.dateInputWrapper}>
                                        <TextInput
                                            style={[styles.textInput, { flex: 1, borderBottomWidth: 0, marginTop: 0 }]}
                                            placeholder="YYYY-MM-DD"
                                            value={newDob}
                                            onChangeText={setNewDob}
                                        />
                                        <CalendarIcon size={20} color={Colors.primary} />
                                    </View>
                                </View>

                                {/* Gender Toggle */}
                                <View style={styles.genderContainer}>
                                    {['Male', 'Female', 'Others'].map(g => (
                                        <TouchableOpacity
                                            key={g}
                                            style={[styles.genderBtn, newGender === g && styles.genderBtnActive]}
                                            onPress={() => setNewGender(g)}
                                        >
                                            <Text style={[styles.genderText, newGender === g && styles.genderTextActive]}>{g}</Text>
                                            <View style={[styles.genderCircle, newGender === g && styles.genderCircleActive]}>
                                                {newGender === g && <View style={styles.genderDot} />}
                                            </View>
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {/* Dropdowns */}
                                <View style={styles.inputGroup}>
                                    <View style={styles.dropdown}>
                                        <Text style={styles.dropdownText}>{newNationality}</Text>
                                        <ChevronDown size={20} color={Colors.primary} />
                                    </View>
                                </View>

                                <View style={styles.inputGroup}>
                                    <View style={styles.dropdown}>
                                        <Text style={styles.dropdownText}>Relationship</Text>
                                        <ChevronDown size={20} color={Colors.primary} />
                                    </View>
                                </View>

                                <TouchableOpacity style={styles.saveBtn} onPress={handleAddMember}>
                                    <Text style={styles.saveText}>Save</Text>
                                </TouchableOpacity>

                                <View style={{ height: 40 }} />
                            </ScrollView>
                        </View>
                    </KeyboardAvoidingView>
                </View>
            </Modal>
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
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 10,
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
        paddingBottom: 40,
    },
    illustrationSection: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    illustration: {
        width: width * 0.7,
        height: 180,
    },
    title: {
        fontSize: 22,
        fontWeight: '700',
        color: Colors.primary,
        marginTop: 15,
    },
    gridContainer: {
        paddingHorizontal: 20,
        marginTop: 20,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 20,
    },
    addCard: {
        width: CARD_WIDTH,
        height: 160,
        backgroundColor: '#fff',
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#FEE2E2',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    plusCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FFF1F2',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    addText: {
        fontSize: 16,
        color: '#94A3B8',
        fontWeight: '600',
    },
    memberCard: {
        width: CARD_WIDTH,
        height: 160,
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 15,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    memberPhoto: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginBottom: 12,
    },
    memberName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 2,
    },
    memberMeta: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#FAF7F2',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        maxHeight: '90%',
    },
    modalContent: {
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 25,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#0D1B34',
    },
    modalSub: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 4,
    },
    closeBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 8,
        marginLeft: 10,
    },
    textInput: {
        backgroundColor: '#fff',
        height: 56,
        borderRadius: 16,
        paddingHorizontal: 20,
        fontSize: 15,
        color: '#0D1B34',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    dateInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        height: 56,
        borderRadius: 16,
        paddingRight: 20,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    genderContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 25,
    },
    genderBtn: {
        flex: 1,
        height: 56,
        backgroundColor: '#FEF2F2',
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 15,
    },
    genderBtnActive: {
        backgroundColor: Colors.primary,
    },
    genderText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.primary,
    },
    genderTextActive: {
        color: '#fff',
    },
    genderCircle: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 2,
        borderColor: Colors.primary,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    genderCircleActive: {
        borderColor: '#fff',
    },
    genderDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Colors.primary,
    },
    dropdown: {
        height: 56,
        backgroundColor: '#fff',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    dropdownText: {
        color: '#94A3B8',
        fontSize: 15,
    },
    saveBtn: {
        height: 60,
        backgroundColor: Colors.primary,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 8,
    },
    saveText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
