const DEFAULT_API_URL = import.meta.env.DEV
  ? "http://localhost:8000"
  : "https://knutpi.tail1e79f5.ts.net"

const API_URL = import.meta.env.VITE_API_URL || DEFAULT_API_URL

export default API_URL
