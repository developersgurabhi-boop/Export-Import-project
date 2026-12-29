const TOKEN_KEY = "accessToken"

export const getAuthToken = () =>
    sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY)

export const clearAuthToken = () => {
    sessionStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(TOKEN_KEY)
}

/** `remember` keeps the token after the browser closes; otherwise it lasts for the tab. */
export const saveAuthToken = (token, { remember = false } = {}) => {
    clearAuthToken()
    const storage = remember ? localStorage : sessionStorage
    storage.setItem(TOKEN_KEY, token)
}
