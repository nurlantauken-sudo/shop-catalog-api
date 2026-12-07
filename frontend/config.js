const pageProtocol = window.location.protocol;
const pageHost = window.location.hostname || "localhost";
const apiPort = ["5500", "5501"].includes(window.location.port)
    ? "3000"
    : window.location.port || "3000";

export const API_URL = `${pageProtocol}//${pageHost}:${apiPort}/api`;
