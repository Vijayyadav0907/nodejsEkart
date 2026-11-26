import { configureStore } from '@reduxjs/toolkit'
import { combineReducers } from 'redux'
import { persistReducer, persistStore } from 'redux-persist'

import authReducer from './authSlice'
import cartReducer from './cartSlice'

// Use an explicit browser storage adapter. This avoids the CommonJS wrapper
// issue that can make `redux-persist/lib/storage` lack getItem/setItem in Vite.
const storage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) => {
    window.localStorage.setItem(key, value)
    return Promise.resolve(value)
  },
  removeItem: (key) => {
    window.localStorage.removeItem(key)
    return Promise.resolve()
  },
}

const rootReducer = combineReducers({ auth: authReducer, cart: cartReducer })
const persistedReducer = persistReducer({ key: 'e-kart', storage, whitelist: ['auth'] }, rootReducer)

export const store = configureStore({ reducer: persistedReducer, middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false }) })
export const persistor = persistStore(store)
