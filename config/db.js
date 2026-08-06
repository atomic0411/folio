const mongoose=require('mongoose')

const connectDB=async()=>{
    const conn=await mongoose.connect(process.env.DB_URL)
    .then(console.log(`DB CONNECTED`))
    .catch(error=>{
        console.log(`DB CONNECTION FAILED ${error}`)
        process.exit(1)
    })
}

module.exports = connectDB;