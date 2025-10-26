import app from "./main.js";
const PORT = 4001;

app.listen(PORT, (req, res) => {
    console.log(`Server is currently running on port ${PORT}`)
})