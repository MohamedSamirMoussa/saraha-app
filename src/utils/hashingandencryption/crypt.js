import CryptoJS from "crypto-js"

export const encryption = (text)=>{
    return CryptoJS.AES.encrypt(text , process.env.SECRET_KEY).toString()
}


export const decryption = (cipherText)=>{
    return CryptoJS.AES.decrypt(cipherText , process.env.SECRET_KEY).toString(CryptoJS.enc.Utf8)
}