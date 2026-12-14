const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
//node getting the static files
app.use(express.static(path.join(__dirname,'login')));

app.get('/', (req,res) =>{
  res.sendFile(path.join(__dirname, 'login', 'index.html'));
});

//LOGIN API
app.post('/api/login', (req, res) => {
  const {username , password} = req.body
  console.log('username received', username)

  //will check the database for user Authentication 
  
  //testing
  res.json({
    sucess: true,
    message: 'login data received'
  });

});
  app.listen(3000, () =>{
    console.log('server is now running')
  })
  
