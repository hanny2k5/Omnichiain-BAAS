import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import Dashboard from './screens/Dashboard';
import Deploy from './screens/Deploy';
import type { FC } from 'react';

const App: FC = () => {
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/deploy" element={<Deploy />} />
      </Routes>
    </Box>
  );
};

export default App;