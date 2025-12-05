import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Typography, Box, CircularProgress } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { styled } from '@mui/material/styles';

const TransactionContainer = styled(Box)(({ theme }) => ({
  padding: theme.spacing(3),
  backgroundColor: '#f7f9fc',
  minHeight: '100vh',
}));

const LoadButton = styled(Button)(({ theme }) => ({
  marginBottom: theme.spacing(2),
  backgroundColor: '#21727fff',
  color: '#ffffff',
  '&:hover': {
    backgroundColor: '#06b6d4',
  },
}));

function TransactionPage() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    handleLoadData();
  }, []);

  const handleLoadData = () => {
    setLoading(true);
    
    // Static dataset
    const staticData = [
      {
        Customer_ID: 'CUST0001',
        Customer_Name: 'John Doe',
        Gender: 'Male',
        Age: 35,
        State: 'California',
        City: 'Los Angeles',
        Bank_Branch: 'Main Branch',
        Account_Type: 'Savings',
        Transaction_ID: 'TX0001',
        Transaction_Date: '2025-09-01',
        Transaction_Time: '10:00:00',
        Transaction_Amount: 150.75,
        Merchant_ID: 'MER0001',
        Transaction_Type: 'Purchase',
        Merchant_Category: 'Grocery',
        Account_Balance: 2000.5,
        Transaction_Device: 'Mobile',
        Transaction_Location: 'Online',
        Device_Type: 'iPhone',
        Is_Fraud: 0,
        Transaction_Currency: 'USD',
        Customer_Contact: 'john.doe@example.com',
        Transaction_Description: 'Grocery shopping',
        Customer_Email: 'john.doe@example.com',
      },
      // Add more sample data as needed
    ];

    // Simple anomaly detection in JavaScript
    const avgAmount = staticData.reduce((sum, tx) => sum + tx.Transaction_Amount, 0) / staticData.length;
    const updatedTransactions = staticData.map((tx, index) => ({
      ...tx,
      anomaly: tx.Transaction_Amount > avgAmount * 2 || tx.Is_Fraud === 1,
      id: tx.Transaction_ID,
    }));

    setTransactions(updatedTransactions);
    setLoading(false);
  };

  const columns = [
    { field: 'Customer_ID', headerName: 'Customer ID', width: 150 },
    { field: 'Customer_Name', headerName: 'Customer Name', width: 150 },
    { field: 'Transaction_Amount', headerName: 'Amount', width: 120 },
    { field: 'Transaction_Type', headerName: 'Type', width: 120 },
    { field: 'Merchant_Category', headerName: 'Category', width: 150 },
    { field: 'Is_Fraud', headerName: 'Is Fraud', width: 100, type: 'boolean' },
    { field: 'anomaly', headerName: 'Anomaly', width: 100, type: 'boolean' },
  ];

  return (
    <TransactionContainer>
      <Typography variant="h4" gutterBottom>
        Transaction Dashboard
      </Typography>
      <LoadButton
        variant="contained"
        onClick={handleLoadData}
        disabled={loading}
      >
        {loading ? <CircularProgress size={24} /> : 'Load Dataset'}
      </LoadButton>
      <Box sx={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={transactions}
          columns={columns}
          pageSize={pageSize}
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          rowsPerPageOptions={[5, 10, 20]}
          pagination
          disableSelectionOnClick
          loading={loading}
          getRowId={(row) => row.Transaction_ID}
        />
      </Box>
    </TransactionContainer>
  );
}

export default TransactionPage;