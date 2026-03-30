import { Colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useSaved } from '@/context/SavedContext';
import { WishlistItem, wishlistService } from '@/services/wishlistService';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
    ArrowLeft,
    ChevronRight,
    Plus,
    X
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function SavedScreen() {
    const router = useRouter();
    const { token } = useAuth();
    const { collections: localCollections } = useSaved();
    const [wishlists, setWishlists] = useState<WishlistItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isModalVisible, setModalVisible] = useState(false);
    const [newListName, setNewListName] = useState('');

    const fetchWishlists = useCallback(async (showLoading = true) => {
        if (!token) return;
        try {
            if (showLoading) setIsLoading(true);
            const response = await wishlistService.getWishlists(token);
            if (response.status === 'success') {
                setWishlists(response.data);
            }
        } catch (error: any) {
            if (error?.status !== 401) {
                console.error('Failed to fetch wishlists:', error);
            }
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [token]);

    useEffect(() => {
        fetchWishlists();
    }, [fetchWishlists]);

    const handleCreateList = async () => {
        if (newListName.trim()) {
            if (!token) return; // Add token guard here
            try {
                const response = await wishlistService.createWishlist(newListName.trim(), token);
                if (response.status === 'success' || response.id) {
                    setNewListName('');
                    setModalVisible(false);
                    fetchWishlists(false); // Refresh after creation
                }
            } catch (error: any) {
                if (error?.status !== 401) {
                    console.error('Failed to create wishlist:', error);
                }
            }
        }
    };

    const onRefresh = () => {
        setIsRefreshing(true);
        fetchWishlists(false);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.headerBtn}>
                    <ArrowLeft size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Saved</Text>
                <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => setModalVisible(true)}
                >
                    <Plus size={24} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            {/* Main List */}
            {isLoading && !isRefreshing ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                </View>
            ) : (
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                    }
                >
                    {wishlists.length > 0 ? (
                        wishlists.map((item) => (
                            <TouchableOpacity
                                key={item.id}
                                style={styles.collectionItem}
                                onPress={() => router.push({
                                    pathname: '/(tabs)/saved-details',
                                    params: { id: item.id, name: item.name }
                                })}
                            >
                                <Image
                                    source={{ uri: item.thumbnail || 'https://via.placeholder.com/150' }}
                                    style={styles.thumbnail}
                                    transition={300}
                                />
                                <View style={styles.colInfo}>
                                    <Text style={styles.colName}>{item.name}</Text>
                                    <Text style={styles.colSub}>{item.count_label}</Text>
                                </View>
                                <ChevronRight size={20} color="#CBD5E1" />
                            </TouchableOpacity>
                        ))
                    ) : (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No saved collections yet.</Text>
                            <TouchableOpacity style={styles.createFirstBtn} onPress={() => setModalVisible(true)}>
                                <Text style={styles.createFirstBtnText}>Create your first list</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            )}

            {/* Create List Modal */}
            <Modal
                visible={isModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.modalOverlay}
                >
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Create New List</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <X size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>List Name</Text>
                            <TextInput
                                style={styles.textInput}
                                placeholder="Enter List Name"
                                placeholderTextColor="#94A3B8"
                                value={newListName}
                                onChangeText={setNewListName}
                                onSubmitEditing={handleCreateList}
                                returnKeyType="done"
                                autoFocus
                            />
                        </View>

                        <TouchableOpacity
                            style={[styles.nextBtn, !newListName.trim() && styles.nextBtnDisabled]}
                            onPress={handleCreateList}
                            disabled={!newListName.trim()}
                        >
                            <Text style={styles.nextText}>Next</Text>
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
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
    },
    addBtn: {
        width: 40,
        height: 40,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    toggleContainer: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        gap: 12,
        marginTop: 10,
        marginBottom: 20,
    },
    toggleBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        height: 48,
        borderRadius: 12,
        backgroundColor: '#F1F5F9',
        gap: 8,
    },
    toggleBtnActive: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    toggleText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#94A3B8',
    },
    toggleTextActive: {
        color: Colors.primary,
    },
    listContent: {
        paddingHorizontal: 24,
        paddingBottom: 100,
    },
    collectionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 10,
        elevation: 2,
    },
    thumbnail: {
        width: 70,
        height: 70,
        borderRadius: 12,
    },
    colInfo: {
        flex: 1,
        marginLeft: 16,
    },
    colName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0D1B34',
        marginBottom: 4,
    },
    colSub: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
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
        paddingBottom: 40,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#0D1B34',
    },
    inputGroup: {
        marginBottom: 30,
    },
    inputLabel: {
        fontSize: 16,
        color: '#0D1B34',
        fontWeight: '600',
        marginBottom: 12,
    },
    textInput: {
        height: 60,
        borderWidth: 1,
        borderColor: '#FEE2E2',
        borderRadius: 30,
        paddingHorizontal: 20,
        fontSize: 16,
        color: '#0D1B34',
    },
    nextBtn: {
        height: 60,
        backgroundColor: Colors.primary,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    nextBtnDisabled: {
        backgroundColor: '#FCA5A5',
    },
    nextText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
    },
    emptyText: {
        fontSize: 16,
        color: '#94A3B8',
        marginBottom: 20,
    },
    createFirstBtn: {
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 25,
        borderWidth: 1,
        borderColor: Colors.primary,
    },
    createFirstBtnText: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
});
