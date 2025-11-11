

import React from 'react';


import { useState } from 'react';


import axios from 'axios';


function SignUpPage() {
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Freelancer'); 


  
  const handleRegister = async (event) => {
   
    event.preventDefault(); 
    try {
      
      const response = await axios.post('http://localhost:5000/api/auth/register', {
        name: name,
        email: email,
        password: password,
        role: role,
      });

      
      console.log('Register ho gaya!');
      console.log('Yeh raha aapka ID Card (Token):', response.data.token);
      alert('successfully registered! Please Login');

  

    } catch (error) {
    
          console.error('Register fail ho gaya:', error.response.data);

          // --- YEH CODE BADLO ---

          // Purana Code (jo undefined de raha tha):
          // alert('Register fail hua: ' + error.response.data.msg);

          // NAYA SMART CODE:
          // Check karo, kya backend ne 'msg' bheja? ya 'errors' ki list bheji?
          const errorMsg = error.response.data.msg || error.response.data.errors[0].msg;
          alert('Register fail hua: ' + errorMsg);
    }
  };


  // --- YEH HAMARA DESIGN (HTML/JSX) HAI ---
  // Hum 'className' mein Tailwind CSS ka istemaal kar rahe hain
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">

        <h1 className="text-3xl font-bold text-center text-gray-900">
          Create Your Account
        </h1>

        {/* Hum form ke 'onSubmit' par 'handleRegister' function ko jod rahe hain */}
        <form className="space-y-6" onSubmit={handleRegister}>

          {/* Name Field */}
          <div>
            <label className="text-sm font-medium text-gray-700">Name</label>
            <input
              type="text"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Your Name"
              value={name} // Iski value 'name' waale memory box se judi hai
              onChange={(e) => setName(e.target.value)} // Jab type karo, toh 'name' box ko update karo
            />
          </div>

          {/* Email Field */}
          <div>
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input
              type="password"
              required
              minLength="6"
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              placeholder="Min. 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Role Field (Client/Freelancer) */}
          <div>
            <label className="text-sm font-medium text-gray-700">Register as a:</label>
            <select
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Freelancer">Freelancer (I want to work)</option>
              <option value="Client">Client (I want to hire)</option>
            </select>
          </div>

          {/* Submit Button */}
          <div>
            <button
              type="submit"
              className="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Register
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SignUpPage;