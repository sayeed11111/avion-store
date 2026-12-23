import { createContext, useContext } from 'react'

export const ContactContext = createContext(() => {})

// Returns a function that opens the "Get in touch" form.
export const useContact = () => useContext(ContactContext)
