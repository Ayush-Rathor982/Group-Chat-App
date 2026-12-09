const express = require('express');
const path = require('path');
const http = require('http');
const { Server } = require("socket.io");
// const fs = require('fs')
const db = require('./utils/db-connection')
// const cookieParser = require('cookie-parser');
// const morgan = require('morgan')


const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messageRoutes');
// const expenseRoutes = require('./routes/expenseRoutes')
// const paymentRoutes = require('./routes/paymentRoutes');
// const premiumRoutes = require('./routes/premiumRoutes');
// const passwordRoutes = require('./routes/passwordRoutes')

// const errorHandler = require('./middleware/errorHandler');

require('dotenv').config();
require('./models')



const app = express();

const server = http.createServer(app);

const { initializeSocket } = require("./utils/socket");


// Initialize Socket.IO
const io = initializeSocket(server);

// Make Socket.IO available inside Express controllers
app.set("io", io);

// const accessLogStream = fs.createWriteStream(
//     path.join(__dirname,'access.log'),
//     {flags: 'a'}
// );

// app.use(morgan('combined',{stream:accessLogStream}));

app.use(express.static('public'))
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// app.use(cookieParser());


app.use('/users',userRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

// app.use('/expenses',expenseRoutes);
// app.use('/password',passwordRoutes);
// app.use('/payment', paymentRoutes);
// app.use('/premium',premiumRoutes)

// app.use(errorHandler);





app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname,"views","signup.html"));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname,"views","signup.html"));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname,"views","login.html"));
});

app.get('/chatWindow', (req, res) => {
    res.sendFile(path.join(__dirname,"views","chatWindow.html"));
});




const port = process.env.PORT || 3000

db.sync({force:true}).then(()=>{
    server.listen(port, () => {
          console.log('Server is running on port 3000');
     })
}).catch(err => {
     console.log(err)
})


