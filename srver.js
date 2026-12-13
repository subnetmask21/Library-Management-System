const express = require('express');
const cors = require('cors')

const app = express();

app.use(cors());
app.use(express.json());

//LOGIN API
app.post('/api/login', (req, res) => {
  const {username , password} = req.body
  console.log('username received', username)
  
  //testing
  res.json({
    sucess: true,
    message: 'login data received'
  });

});
  app.listen(3000, () =>{
    console.log('server is now running')
  })
  
