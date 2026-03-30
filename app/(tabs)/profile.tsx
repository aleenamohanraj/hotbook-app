import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { authService } from '@/services/authService';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    Calendar,
    Camera,
    ChevronRight,
    Edit2,
    Gift,
    Headset,
    Heart,
    Info,
    LogOut,
    MessageCircle,
    PenTool,
    Phone,
    Ticket,
    Trash2,
    X
} from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';



export default function ProfileScreen() {
    const router = useRouter();
    const { user, logout, updateProfile, token } = useAuth();
    console.log('[DEBUG] Profile render - avatar:', user?.avatar, 'avatar_url:', user?.avatar_url);

    // Edit Modal State
    const [isEditModalVisible, setEditModalVisible] = useState(false);
    const [editName, setEditName] = useState(user?.name || '');
    const [editEmail, setEditEmail] = useState(user?.email || '');
    const [editPhone, setEditPhone] = useState(user?.phone || '');
    const [editAvatar, setEditAvatar] = useState<string | null>(null);
    const [isSupportModalVisible, setSupportModalVisible] = useState(false);

    // Helper to resolve avatar URI from various fields
    const getAvatarUri = (currentAvatar?: string | null) => {
        // Keeps local preview working when the user picks a new photo from the gallery
        if (currentAvatar && (currentAvatar.startsWith('file://') || currentAvatar.startsWith('content://'))) {
            return currentAvatar;
        }

        let finalUri = user?.avatar_url;

        // If the backend incorrectly returns the broken S3 bucket URL instead of the local storage URL where files actually reside
        if (finalUri && finalUri.includes('hotbook-s3.s3.ap-south-1.amazonaws.com')) {
            finalUri = finalUri.replace('https://hotbook-s3.s3.ap-south-1.amazonaws.com', 'https://hotbook.lilacinfotech.com/storage');
        }
        // If the backend returned a localhost dev URL incorrectly or a relative path
        else if (finalUri && finalUri.includes('localhost')) {
            finalUri = finalUri.replace(/https?:\/\/localhost(:\d+)?/g, 'https://hotbook.lilacinfotech.com');
        } else if (finalUri && !finalUri.startsWith('http')) {
            const cleanPath = finalUri.startsWith('/') ? finalUri.substring(1) : finalUri;
            finalUri = `https://hotbook.lilacinfotech.com/storage/${cleanPath}`;
        } else if (!finalUri && user?.avatar) {
            const cleanPath = user.avatar.startsWith('/') ? user.avatar.substring(1) : user.avatar;
            finalUri = `https://hotbook.lilacinfotech.com/storage/${cleanPath}`;
        }

        return finalUri || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random`;
    };

    const pickImage = async () => {
        try {
            // Request permissions
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

            if (status !== 'granted') {
                alert('Sorry, we need camera roll permissions to change your profile picture!');
                return;
            }

            // Launch gallery
            let result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.1, // Lower quality for faster uploads
            });

            console.log('[DEBUG] ImagePicker Result:', result);

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const selectedUri = result.assets[0].uri;
                setEditAvatar(selectedUri);
            }
        } catch (error: any) {
            console.error('[Profile] Error picking image:', error);
            alert('Failed to open image gallery');
        }
    };

    const handleSave = async () => {
        try {
            await updateProfile({
                name: editName,
                email: editEmail,
                phone: editPhone,
                avatar: editAvatar || undefined,
            });
            setEditModalVisible(false);
        } catch (error) {
            alert('Failed to update profile');
        }
    };
    const handleDeleteAccount = async () => {
        Alert.alert(
            "Delete Account",
            "Are you sure you want to permanently delete your account? This action cannot be undone.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            if (!token) return;
                            const response = await authService.deleteAccount(token);
                            if (response.success) {
                                Alert.alert("Success", response.message);
                                await logout();
                            } else {
                                Alert.alert("Error", response.message || "Failed to delete account");
                            }
                        } catch (error) {
                            console.error('Failed to delete account:', error);
                            Alert.alert("Error", "Something went wrong. Please try again later.");
                        }
                    }
                }
            ]
        );
    };
    const MenuItem = ({ icon: Icon, label, onPress, showBorder = true, isDestructive = false }: any) => (
        <TouchableOpacity
            style={[styles.menuItem, !showBorder && { borderBottomWidth: 0 }]}
            onPress={onPress}
        >
            <View style={styles.menuItemLeft}>
                <View style={styles.iconContainer}>
                    <Icon size={20} color={isDestructive ? '#EF4444' : Colors.primary} />
                </View>
                <Text style={[styles.menuLabel, isDestructive && { color: '#EF4444' }]}>{label}</Text>
            </View>
            <ChevronRight size={18} color="#94A3B8" />
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Header with Gradient */}
                <LinearGradient
                    colors={['#ffd6da', '#fff']}
                    style={styles.headerGradient}
                >
                    <SafeAreaView style={styles.safeHeader}>
                        <View style={styles.topNav}>
                            <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                                <ArrowLeft size={24} color="#000" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => {
                                setEditName(user?.name || '');
                                setEditEmail(user?.email || '');
                                setEditPhone(user?.phone || '');
                                setEditAvatar(null);
                                setEditModalVisible(true);
                            }} style={styles.headerBtn}>
                                <Edit2 size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.profileSection}>
                            <View style={styles.avatarWrapper}>
                                <Image
                                    source={{ uri: getAvatarUri() }}
                                    style={styles.avatar}
                                    contentFit="cover"
                                    transition={500}
                                    onError={(err) => console.log('[IMAGE ERROR] Global:', err.error, 'URI:', getAvatarUri())}
                                />
                            </View>
                            <View style={styles.infoCol}>
                                <Text style={styles.userName}>{user?.name || 'User'}</Text>
                                {user?.phone && <Text style={styles.userDetails}>{user.phone}</Text>}
                                {user?.email && <Text style={styles.userDetails}>{user.email}</Text>}
                            </View>
                        </View>
                    </SafeAreaView>
                </LinearGradient>

                <View style={styles.content}>
                    <View style={styles.menuCard}>
                        <MenuItem icon={Heart} label="Saved" onPress={() => router.push('/(tabs)/saved')} />
                        <MenuItem icon={Calendar} label="My Bookings" onPress={() => router.push('/(tabs)/explore')} />
                        <MenuItem icon={PenTool} label="My Reviews" onPress={() => router.push('/my-reviews')} />
                        <MenuItem icon={Ticket} label="Coupons" onPress={() => router.push('/coupons')} />
                        <MenuItem icon={Gift} label="Refer And Earn" onPress={() => router.push('/refer')} />
                        <MenuItem icon={Headset} label="Customer Support" onPress={() => setSupportModalVisible(true)} />
                        <MenuItem icon={Info} label="About" onPress={() => router.push('/about')} showBorder={false} />
                    </View>

                    <View style={[styles.menuCard, { marginBottom: 120 }]}>
                        <MenuItem icon={LogOut} label="Log Out" onPress={logout} />
                        <MenuItem icon={Trash2} label="Delete Account" isDestructive showBorder={false} onPress={handleDeleteAccount} />
                    </View>
                </View>
            </ScrollView>

            {/* Edit Profile Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isEditModalVisible}
                onRequestClose={() => setEditModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Edit Profile</Text>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                                <X size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Photo Picker Preview */}
                            <View style={styles.modalAvatarSection}>
                                <TouchableOpacity style={styles.modalAvatarWrapper} onPress={pickImage}>
                                    <Image
                                        source={{ uri: getAvatarUri(editAvatar) }}
                                        style={styles.modalAvatar}
                                        contentFit="cover"
                                        transition={500}
                                        onError={(err) => console.log('[IMAGE ERROR] Modal:', err.error, 'URI:', getAvatarUri(editAvatar))}
                                    />
                                    <View style={styles.cameraBadge}>
                                        <Camera size={20} color="#fff" />
                                    </View>
                                </TouchableOpacity>
                                <TouchableOpacity onPress={pickImage}>
                                    <Text style={styles.changePhotoText}>Change Profile Picture</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Display Name</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={editName}
                                    onChangeText={setEditName}
                                    placeholder="Enter your name"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Phone Number</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={editPhone}
                                    onChangeText={setEditPhone}
                                    placeholder="Enter phone number"
                                    keyboardType="phone-pad"
                                />
                            </View>

                            <View style={styles.inputGroup}>
                                <Text style={styles.inputLabel}>Email Address</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={editEmail}
                                    onChangeText={setEditEmail}
                                    placeholder="Enter email"
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>

                            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                                <Text style={styles.saveBtnText}>Save Changes</Text>
                            </TouchableOpacity>

                            <View style={{ height: 20 }} />
                        </ScrollView>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            {/* Contact & Support Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isSupportModalVisible}
                onRequestClose={() => setSupportModalVisible(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setSupportModalVisible(false)}
                >
                    <View style={styles.supportModalContent}>
                        <View style={styles.supportModalHeader}>
                            <Text style={styles.supportModalTitle}>Contact & Support</Text>
                        </View>

                        <TouchableOpacity style={styles.supportBtn}>
                            <View style={styles.supportBtnLeft}>
                                <View style={[styles.supportIconBox, { backgroundColor: '#FEE2E2' }]}>
                                    <Phone size={20} color={Colors.primary} />
                                </View>
                                <Text style={styles.supportBtnText}>Call</Text>
                            </View>
                            <ChevronRight size={18} color="#94A3B8" />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.supportBtn}>
                            <View style={styles.supportBtnLeft}>
                                <View style={[styles.supportIconBox, { backgroundColor: '#DCFCE7' }]}>
                                    <MessageCircle size={20} color="#22C55E" />
                                </View>
                                <Text style={styles.supportBtnText}>Whatsapp</Text>
                            </View>
                            <ChevronRight size={18} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAF7F2',
    },
    scrollContent: {
        paddingBottom: 20,
    },
    headerGradient: {
        width: '100%',
        paddingBottom: 40,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    safeHeader: {
        paddingHorizontal: 24,
    },
    topNav: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
    },
    headerBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
    },
    avatarWrapper: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 8,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#fff',
    },
    infoCol: {
        marginLeft: 20,
        justifyContent: 'center',
    },
    userName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#0D1B34',
        marginBottom: 4,
    },
    userDetails: {
        fontSize: 14,
        color: '#64748B',
        lineHeight: 20,
        fontWeight: '500',
    },
    content: {
        paddingHorizontal: 24,
        marginTop: -20,
    },
    menuCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        marginBottom: 20,
        paddingHorizontal: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    menuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 18,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    menuItemLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    menuLabel: {
        marginLeft: 12,
        fontSize: 16,
        fontWeight: '600',
        color: '#0D1B34',
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#0D1B34',
    },
    modalAvatarSection: {
        alignItems: 'center',
        marginVertical: 20,
    },
    modalAvatarWrapper: {
        position: 'relative',
        marginBottom: 12,
    },
    modalAvatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 3,
        borderColor: '#F1F5F9',
    },
    cameraBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Colors.primary,
        borderWidth: 2,
        borderColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    changePhotoText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
        marginBottom: 8,
        marginLeft: 4,
    },
    textInput: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 16,
        fontSize: 16,
        color: '#0D1B34',
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 16,
        padding: 18,
        alignItems: 'center',
        marginTop: 20,
    },
    saveBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    supportModalContent: {
        width: '100%',
        backgroundColor: '#fff',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        paddingBottom: 40,
    },
    supportModalHeader: {
        marginBottom: 24,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    supportModalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0D1B34',
    },
    supportBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 12,
    },
    supportBtnLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    supportIconBox: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
    },
    supportBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155',
    },
});
