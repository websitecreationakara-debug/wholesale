import { createContext, useContext } from 'react'

// Lets any "Contact to order" button open the business picker.
export const ContactContext = createContext({ openPicker: () => {} })
export const useContact = () => useContext(ContactContext)
