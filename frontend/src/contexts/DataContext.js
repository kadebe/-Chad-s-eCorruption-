import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [procurements, setProcurements] = useState([]);
  const [loading, setLoading] = useState(false);

   const getUserId = () => {
    const userId = localStorage.getItem('userId');
    const parsedId = parseInt(userId, 10);
    return isNaN(parsedId) ? 1 : parsedId;
  };

  const getUserRole = () => {
    return localStorage.getItem('userRole') || 'user';
  };

  const fetchData = async (endpoint, params = {}) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8000/${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
        params: params
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching ${endpoint}:`, error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  // Add refreshData function
  const refreshData = async () => {
    try {
      const [txns, procs] = await Promise.all([
        fetchData('transactions'),
        fetchData('procurements'),
      ]);
      setTransactions(txns);
      setProcurements(procs);
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };
  


  useEffect(() => {
    const loadData = async () => {
      try {
        const [txns, procs] = await Promise.all([
          fetchData('transactions'),
          fetchData('procurements'),
        ]);
        setTransactions(txns);
        setProcurements(procs);
      } catch (error) {
        console.error('Error loading initial data:', error);
      }
    };
    loadData();
  }, []);

  const createTransaction = async (transactionData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:8000/transactions/', transactionData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions((prev) => [...prev, response.data]);
    } catch (error) {
      console.error('Error creating transaction:', error.response?.data || error.message);
      throw error;
    }
  };

 const createProcurement = async (procurementData) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.post('http://localhost:8000/procurements/', procurementData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    });
    setProcurements((prev) => [...prev, response.data]);
    return response.data;
  } catch (error) {
    console.error('Error creating procurement:', error.response?.data || error.message);
    throw error;
  }
};

  return (
    <DataContext.Provider value={{ transactions, procurements, createTransaction, createProcurement, loading }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}