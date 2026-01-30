
 import ReactDOM from 'react-dom/client';


import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';


import SalonList from './Salonlist';
import Detail from './Detail';
import Login from './Login';
import User from './User';
import shop from './Shopreg';
import Shopreg from './Shopreg';
import Book from './Book';


const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(

   <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path='/home' element={<Home/>}/>
      
        <Route path="/salons" element={<SalonList />} />
        <Route path="/detail/:id" element={<Detail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<User />} />
        <Route path="/shop" element={<Shopreg/>}    />
        <Route path="/book" element={<Book/>}/>
      </Routes>
    </Router>

);

