import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Customer from './pages/Customer';

function App() {
  return (
    <Router>
      <Routes>
        {/* បើកទំព័រ Login នៅផ្លូវដើម */}
        <Route path="/" element={<Login />} />
        
        {/* បើកទំព័រ Customer នៅផ្លូវ /customer */}
        <Route path="/customer" element={<Customer />} />
      </Routes>
    </Router>
  );
}

export default App;