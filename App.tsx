import React from 'react';
import { AssetRemapper } from './components/AssetRemapper';
import { Layout } from './components/Layout';

const App: React.FC = () => {
  return (
    <Layout>
      <AssetRemapper />
    </Layout>
  );
};

export default App;