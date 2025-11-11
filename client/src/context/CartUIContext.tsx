import React, { createContext, useContext, useState } from 'react';

type CartUIContextValue = {
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
};

const CartUIContext = createContext<CartUIContextValue | undefined>(undefined);

export const CartUIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <CartUIContext.Provider value={{ cartOpen, setCartOpen }}>
      {children}
    </CartUIContext.Provider>
  );
};

export const useCartUI = () => {
  const context = useContext(CartUIContext);
  if (!context) {
    throw new Error('useCartUI must be used within CartUIProvider');
  }
  return context;
};
