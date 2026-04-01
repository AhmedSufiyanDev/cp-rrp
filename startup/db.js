const User = require('../modules/user/model/index'); 
const bcrypt = require('bcryptjs');

async function seedUserData(){ 
  let userData=[
    {'name':'Admin', 'mobile':'+923315080443','password':bcrypt.hashSync('12345678', 10),'email':'admin@cprrp.com','role':1,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Naeem Ali', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'naeem.ali@rockvillegroup.com','role':4,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Sagheer', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'accounts.rvt@rockvillegroup.com','role':4,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Haseeb', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'haseeb@rockvillegroup.com','role':5,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Hamza Yaqoob', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'hamza.yaqoob@rockvillegroup.com','role':5,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Zohaib', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'zohaib.ahmed@rockvillegroup.com','role':5,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Ahmed', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'ahmed@rockvillegroup.com','role':6,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Sulyman', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'sulyman@rockvillegroup.com','role':6,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
    {'name':'Abu-Bakar', 'mobile':'','password':bcrypt.hashSync('12345678', 10),'email':'abubakar@rockvillegroup.com','role':6,'avatar':"//www.gravatar.com/avatar/bd27368dbbe8914f56361c4835b05174?s=200&r=pg&d=mm",'address':"Rockvillegroup"},
  ];
  let i=0;
  let element='';
  let userCount=0;
  for(i;i<userData.length;i++){
    element=userData[i];  
    userCount = await User.where('email', element.email).get();
    userCount = userCount.toJSON();  
    if(!userCount.length){
      await new User(element).save(); 
    } 
  }
} 

module.exports = function() { 
  seedUserData();
};