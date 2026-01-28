import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { CartItemDTO } from '@/types';

interface CartState {
    items: CartItemDTO[];
    isOpen: boolean;
    addItem: (item: CartItemDTO) => void;
    removeItem: (variantId: string) => void;
    updateQuantity: (variantId: string, quantity: number) => void;
    clearCart: () => void;
    toggleCart: () => void;
    openCart: () => void;
    closeCart: () => void;

    // Computed
    getSubtotal: () => number;
    getTotalItems: () => number;
}

export const useCart = create<CartState>()(
    persist(
        (set, get) => ({
            items: [],
            isOpen: false,

            addItem: (newItem) => {
                set((state) => {
                    const existingItem = state.items.find(i => i.variant_id === newItem.variant_id);
                    if (existingItem) {
                        return {
                            items: state.items.map(i =>
                                i.variant_id === newItem.variant_id
                                    ? { ...i, quantity: i.quantity + newItem.quantity, subtotal: (i.quantity + newItem.quantity) * i.unit_price }
                                    : i
                            )
                        };
                    }
                    return { items: [...state.items, newItem] };
                });
                get().openCart();
            },

            removeItem: (variantId) => {
                set((state) => ({
                    items: state.items.filter(i => i.variant_id !== variantId)
                }));
            },

            updateQuantity: (variantId, quantity) => {
                set((state) => ({
                    items: state.items.map(i =>
                        i.variant_id === variantId
                            ? { ...i, quantity, subtotal: quantity * i.unit_price }
                            : i
                    )
                }));
            },

            clearCart: () => set({ items: [] }),

            toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
            openCart: () => set({ isOpen: true }),
            closeCart: () => set({ isOpen: false }),

            getSubtotal: () => {
                return get().items.reduce((acc, item) => acc + item.subtotal, 0);
            },

            getTotalItems: () => {
                return get().items.reduce((acc, item) => acc + item.quantity, 0);
            }
        }),
        {
            name: 'honey-market-cart', // name of the item in the storage (must be unique)
            storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
        }
    )
);
