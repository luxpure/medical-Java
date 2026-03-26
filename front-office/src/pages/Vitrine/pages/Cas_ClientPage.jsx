
const Cas_ClientPage = () => {
  return (
    <>
      {/* Hero Section About */}
        <section className="relative py-20 lg:py-28 bg-gradient-to-br from-[#0F1A2F] via-[#1A237E] to-[#0F172A] overflow-hidden">
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-10 left-10 w-72 h-72 bg-[#00BCD4] rounded-full mix-blend-multiply filter blur-xl animate-float-slow"></div>
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#5E35B1] rounded-full mix-blend-multiply filter blur-xl animate-float-medium"></div>
          </div>
          
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className='text-center transform transition-all duration-1000'>
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full mb-6">
                <div className="w-2 h-2 bg-[#00BCD4] rounded-full animate-pulse"></div>
                <span className="text-white text-sm font-medium">...</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
                Cas client 
              </h1>
              
              <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
                à devlopper .
              </p>
            </div>
          </div>
        </section>
    </>
  );
};

export default Cas_ClientPage;