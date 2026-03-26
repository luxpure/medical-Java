import { Grid, List } from 'lucide-react';

const ViewModeSwitch = ({ viewMode, setViewMode }) => {
  return (
    <div className="flex justify-end my-4">
      <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-1 flex border border-white/20 relative">
        {/* Indicateur de position */}
        <div 
          className={`absolute top-1 bottom-1 rounded-lg bg-gradient-to-r from-blue-500 to-teal-500 shadow-lg transition-all duration-500 ease-in-out ${
            viewMode === 'grid' ? 'left-2 w-20' : 'left-22 w-20'
          }`}
        />
        
        <button
          onClick={() => setViewMode('grid')}
          className={`relative z-10 px-4 py-2 rounded-lg transition-colors duration-300 flex items-center gap-2 ${
            viewMode === 'grid' ? 'text-white font-semibold' : 'text-black/80 hover:text-black'
          }`}
        >
          <Grid className="h-4 w-4" />
          <span className="text-sm font-medium">Grid</span>
        </button>
        
        <button
          onClick={() => setViewMode('list')}
          className={`relative z-10 px-4 py-2 rounded-lg transition-colors duration-300 flex items-center gap-2 ${
            viewMode === 'list' ? 'text-white font-semibold' : 'text-black/80 hover:text-black'
          }`}
        >
          <List className="h-4 w-4" />
          <span className="text-sm font-medium">List</span>
        </button>
      </div>
    </div>
  );
};

export default ViewModeSwitch;