import React, { useMemo, memo } from 'react';
import { 
  Calculator, Receipt, DollarSign, Percent, TrendingUp, 
  Award, CheckCircle, Shield, Sparkles, CreditCard, 
  Hotel, Users, Calendar, Tag, Info, AlertCircle,
  PieChart, TrendingDown
} from 'lucide-react';

// ===================================================================
// UTILITAIRE DE FORMATAGE
// ===================================================================
const formatCurrency = (amount, currency = 'MAD') => {
  return `${amount.toLocaleString('fr-MA', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  })} ${currency}`;
};

// ===================================================================
// COMPOSANTS RÉUTILISABLES
// ===================================================================
const PriceLine = memo(({ label, amount, type = 'neutral', icon: Icon, rate = null, showSign = false }) => {
  const typeStyles = {
    neutral: 'bg-gray-50 border-gray-200 text-gray-800',
    primary: 'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-green-50 border-green-200 text-green-700',
    warning: 'bg-amber-50 border-amber-200 text-amber-700',
    danger: 'bg-red-50 border-red-200 text-red-700',
    purple: 'bg-purple-50 border-purple-200 text-purple-700',
    total: 'bg-gradient-to-r from-blue-600 to-indigo-700 border-blue-700 text-white shadow-lg'
  };

  const isNegative = amount < 0;
  const displayAmount = Math.abs(amount);

  return (
    <div className={`flex items-center justify-between p-4 rounded-xl border-2 ${typeStyles[type]} transition-all hover:scale-[1.01]`}>
      <div className="flex items-center gap-3">
        {Icon && (
          <div className={`p-2 rounded-lg ${type === 'total' ? 'bg-white/20' : 'bg-white'}`}>
            <Icon className={`w-4 h-4 ${type === 'total' ? 'text-white' : ''}`} />
          </div>
        )}
        <div>
          <span className={`font-semibold ${type === 'total' ? 'text-lg' : ''}`}>
            {label}
          </span>
          {rate && (
            <span className="ml-2 text-sm opacity-75">
              ({rate}%)
            </span>
          )}
        </div>
      </div>
      <span className={`font-bold ${type === 'total' ? 'text-2xl' : 'text-lg'}`}>
        {showSign && isNegative && '- '}
        {formatCurrency(displayAmount)}
      </span>
    </div>
  );
});

const StatCard = memo(({ icon: Icon, label, value, color = 'blue', subtext = null }) => {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-700 border-blue-300',
    green: 'bg-green-100 text-green-700 border-green-300',
    purple: 'bg-purple-100 text-purple-700 border-purple-300',
    amber: 'bg-amber-100 text-amber-700 border-amber-300',
    red: 'bg-red-100 text-red-700 border-red-300'
  };

  return (
    <div className={`p-4 rounded-xl border-2 ${colorClasses[color]} transition-all hover:scale-105`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className="w-5 h-5" />
        <span className="text-sm font-medium">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {subtext && (
        <div className="text-xs opacity-75 mt-1">{subtext}</div>
      )}
    </div>
  );
});

const InfoBanner = memo(({ icon: Icon, title, children, color = 'blue' }) => {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    green: 'bg-green-50 border-green-200 text-green-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    purple: 'bg-purple-50 border-purple-200 text-purple-800'
  };

  return (
    <div className={`p-5 rounded-xl border-2 ${colorClasses[color]}`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-5 h-5" />
        <h3 className="font-bold text-lg">{title}</h3>
      </div>
      {children}
    </div>
  );
});

// ===================================================================
// COMPOSANT PRINCIPAL
// ===================================================================
const Step3Tarification = memo(({ reservation, bookingData }) => {
  // La tarification est dans bookingData.pricing
  const pricing = useMemo(() => bookingData?.pricing || {}, [bookingData]);

  // Données principales
  const room = bookingData?.room || {};
  const taxes = pricing.taxes || {};
  const commissions = pricing.commissions || {};
  const repartition = pricing.repartition || {};

  // Extras et remise
  const extrasTotal = reservation?.pricing?.extrasTotal || 0;
  const discountRate = reservation?.pricing?.discount || 0;

  // Calculs finaux
  const calculations = useMemo(() => {
    const roomHT = pricing.baseHT || 0;
    const roomTaxes = repartition.total_taxes || 0;
    const roomCommissions = pricing.commissions.total || 0; // total commissions

    // Sous-total avec extras
    const subtotalWithExtras = roomHT + extrasTotal;

    // Remise
    const discountAmount = subtotalWithExtras * (discountRate / 100);
    const afterDiscount = subtotalWithExtras - discountAmount;

    // Total final (TTC)
    const grandTotal = pricing.totalTTC + extrasTotal  || 0;

    return {
      // Prix de la chambre
      pricePerNight: room.pricePerNight || 0,
      nights: bookingData.stay?.nights || 1,
      baseHT: pricing.baseHT || 0,

      // Chambre
      roomHT,
      roomTaxes,
      roomCommissions,
      roomTTC: pricing.totalTTC || 0,

      // Extras et remise
      extrasTotal,
      discountRate,
      discountAmount,
      afterDiscount,

      // Total final
      grandTotal,

      // Répartition
      hotelNet: repartition.hotel_net || 0,
      platformCommission: commissions.plateforme?.montant || 0,
      agencyCommission: commissions.agence?.montant || 0,

      // Taux
      platformRate: commissions.plateforme?.valeur || 0,
      agencyRate: commissions.agence?.valeur || 0,
      taxRate: pricing.totalTaxesRate || 0
    };
  }, [pricing, room, repartition, extrasTotal, discountRate, bookingData.stay]);
  // Informations réservation
  const reservationInfo = useMemo(() => ({
    hotelName: bookingData?.hotel?.name || 'Hôtel',
    roomType: room.type || 'Standard',
    roomNumber: room.number || 'N/A',
    capacity: room.capacity || 0,
    checkIn: bookingData?.stay?.checkIn || '',
    checkOut: bookingData?.stay?.checkOut || '',
    adults: bookingData?.guests?.adults || 0,
    children: bookingData?.guests?.children || 0
  }), [bookingData, room]);

  // Formater les dates
  const formatDate = (dateStr) => {
    if (!dateStr) return '--';
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* EN-TÊTE AVEC CONTEXTE */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
              <Calculator className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Récapitulatif Tarifaire</h1>
              <p className="text-blue-100 text-sm mt-1">
                Détails complets de la réservation
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-blue-200">Total à payer</div>
            <div className="text-3xl font-bold">
              {formatCurrency(calculations.grandTotal)}
            </div>
          </div>
        </div>

        {/* Infos réservation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4 border-t border-white/20">
          <div>
            <div className="text-xs text-blue-200">Hôtel</div>
            <div className="font-semibold truncate">{reservationInfo.hotelName}</div>
          </div>
          <div>
            <div className="text-xs text-blue-200">Chambre</div>
            <div className="font-semibold">{reservationInfo.roomType} - {reservationInfo.roomNumber}</div>
          </div>
          <div>
            <div className="text-xs text-blue-200">Dates</div>
            <div className="font-semibold text-sm">
              {formatDate(reservationInfo.checkIn)} → {formatDate(reservationInfo.checkOut)}
            </div>
          </div>
          <div>
            <div className="text-xs text-blue-200">Voyageurs</div>
            <div className="font-semibold">
              {reservationInfo.adults} adulte{reservationInfo.adults > 1 ? 's' : ''}
              {reservationInfo.children > 0 && `, ${reservationInfo.children} enfant${reservationInfo.children > 1 ? 's' : ''}`}
            </div>
          </div>
        </div>
      </div>

      {/* STATISTIQUES RAPIDES */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={Hotel}
          label="Prix/nuit"
          value={formatCurrency(calculations.pricePerNight)}
          color="blue"
          subtext={`${calculations.nights} nuit${calculations.nights > 1 ? 's' : ''}`}
        />
        <StatCard
          icon={Tag}
          label="Services extras"
          value={formatCurrency(calculations.extrasTotal)}
          color="green"
          subtext={calculations.extrasTotal > 0 ? 'Inclus' : 'Aucun'}
        />
        <StatCard
          icon={TrendingUp}
          label="Commissions"
          value={formatCurrency(calculations.roomCommissions)}
          color="purple"
          subtext={`${commissions.pourcentage_sur_base || 0}% du HT`}
        />
        <StatCard
          icon={Percent}
          label="Taxes"
          value={formatCurrency(calculations.roomTaxes)}
          color="amber"
          subtext={`TVA ${calculations.taxRate}%`}
        />
      </div>

      {/* CONTENU PRINCIPAL */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* COLONNE GAUCHE - DÉTAILS DES COÛTS */}
        <div className="space-y-6">
          
          {/* DÉTAILS DE LA CHAMBRE */}
        <InfoBanner icon={Receipt} title="Détails Chambre" color="blue">
          <div className="space-y-3">
            
            {/* Ligne 1 : Prix par nuit */}
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Prix par nuit (HT)</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(calculations.pricePerNight)}
              </span>
            </div>

            {/* Ligne 2 : Nombre de nuits */}
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Nombre de nuits</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">×</span>
                <span className="font-semibold text-gray-900">{calculations.nights}</span>
                <span className="text-sm text-gray-500">nuit{calculations.nights > 1 ? 's' : ''}</span>
              </div>
            </div>

            {/* Séparateur visuel */}
            <div className="h-px bg-gray-200 my-1"></div>

            {/* Ligne 3 : Sous-total chambre */}
            <div className="flex justify-between items-center">
              <span className="text-gray-700">Chambre HT</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(calculations.pricePerNight * calculations.nights)}
              </span>
            </div>

            {/* Ligne 4 : Frais de service */}
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-1">
                <span className="text-gray-700">Frais de service</span>
                <span className="text-xs text-gray-500">
                  ({calculations.totalCommissions}%)
                </span>
              </div>
              <span className="font-semibold text-gray-900">
                {formatCurrency(calculations.roomCommissions)}
              </span>
            </div>

            {/* Séparateur épais avant le total */}
            <div className="h-0.5 bg-blue-200 my-2"></div>

            {/* Ligne 5 : TOTAL CHAMBRE - Mise en évidence */}
            <div className="flex justify-between items-center pt-1">
              <div>
                <span className="font-semibold text-gray-900">Sous-total chambre</span>
                <p className="text-xs text-gray-500 mt-1">
                  Chambre HT + Frais de service
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-blue-700">
                  {formatCurrency(calculations.baseHT)}
                </div>
                <div className="text-xs text-gray-500 mt-1">avant taxes</div>
              </div>
            </div>

          </div>
        </InfoBanner>

          {/* Services supplémentaires */}
          {calculations.extrasTotal > 0 && (
            <InfoBanner icon={Sparkles} title="Services Supplémentaires" color="green">
              <div className="space-y-2">
                {reservation.services?.extras?.map((extra, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>
                      {extra.name}
                      {extra.quantity > 1 && ` (×${extra.quantity})`}
                    </span>
                    <span className="font-semibold">{formatCurrency(extra.total)}</span>
                  </div>
                ))}
                <div className="pt-2 border-t border-green-200">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total extras</span>
                    <span className="font-bold text-lg">{formatCurrency(calculations.extrasTotal)}</span>
                  </div>
                </div>
              </div>
            </InfoBanner>
          )}

          {/* Remise
          {calculations.discountAmount > 0 && (
            <InfoBanner icon={TrendingDown} title="Remise appliquée" color="green">
              <div className="flex justify-between">
                <span className="font-semibold">Réduction ({calculations.discountRate}%)</span>
                <span className="font-bold text-lg text-green-700">
                  - {formatCurrency(calculations.discountAmount)}
                </span>
              </div>
            </InfoBanner>
          )} */}

          {/* Répartition des revenus */}
          <InfoBanner icon={PieChart} title="Répartition Financière" color="purple">
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                <div className="flex items-center gap-2">
                  <Hotel className="w-4 h-4 text-blue-600" />
                  <span className="text-sm">Revenu net hôtel</span>
                </div>
                <span className="font-bold">{formatCurrency(calculations.hotelNet)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-600" />
                  <span className="text-sm">Commission plateforme ({calculations.platformRate}%)</span>
                </div>
                <span className="font-bold">{formatCurrency(calculations.platformCommission)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm">Commission agence ({calculations.agencyRate}%)</span>
                </div>
                <span className="font-bold">{formatCurrency(calculations.agencyCommission)}</span>
              </div>
            </div>
          </InfoBanner>
        </div>

        {/* COLONNE DROITE - CALCUL FINAL */}
        <div className="space-y-6">
          
          {/* Calcul du total */}
          <InfoBanner icon={Calculator} title="Calcul du Total" color="blue">
            <div className="space-y-3">
              <PriceLine
                icon={Hotel}
                label="Chambre (HT + Commissions)"
                amount={calculations.roomHT}
                type="neutral"
              />
              
              {calculations.extrasTotal > 0 && (
                <PriceLine
                  icon={Sparkles}
                  label="Services supplémentaires"
                  amount={calculations.extrasTotal}
                  type="success"
                />
              )}
              
              {calculations.discountAmount > 0 && (
                <PriceLine
                  icon={TrendingDown}
                  label="Remise"
                  amount={-calculations.discountAmount}
                  type="success"
                  rate={calculations.discountRate}
                  showSign
                />
              )}
              
              <PriceLine
                icon={Percent}
                label="Taxes"
                amount={calculations.roomTaxes}
                type="warning"
                rate={calculations.taxRate}
              />
              
              <div className="pt-4">
                <PriceLine
                  icon={CreditCard}
                  label="TOTAL À PAYER"
                  amount={calculations.grandTotal}
                  type="total"
                />
              </div>
            </div>
          </InfoBanner>

          {/* Détails des taxes */}
          <InfoBanner icon={Info} title="Détail des Taxes" color="amber">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>TVA ({taxes.tva?.taux || 0}%)</span>
                <span className="font-semibold">{formatCurrency(taxes.tva?.montant || 0)}</span>
              </div>
              {taxes.sejour && taxes.sejour.montant > 0 && (
                <div className="flex justify-between text-sm">
                  <span>Taxe de séjour ({taxes.sejour.mode === 'fixe' ? 'fixe' : taxes.sejour.taux + '%'})</span>
                  <span className="font-semibold">{formatCurrency(taxes.sejour.montant)}</span>
                </div>
              )}
              <div className="pt-2 border-t border-amber-200">
                <div className="flex justify-between">
                  <span className="font-semibold">Total taxes</span>
                  <span className="font-bold">{formatCurrency(calculations.roomTaxes)}</span>
                </div>
              </div>
            </div>
          </InfoBanner>
        </div>
      </div>

      {/* RÉSUMÉ FINAL GRAND FORMAT */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-3">
            <CreditCard className="w-5 h-5" />
            <span className="font-semibold">Montant Total à Régler</span>
          </div>
          <div className="text-5xl font-bold mb-2">
            {formatCurrency(calculations.grandTotal)}
          </div>
          <div className="text-blue-100">
            Toutes taxes et commissions comprises
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-white/20">
          <div className="text-center">
            <div className="text-2xl font-bold">{formatCurrency(calculations.baseHT)}</div>
            <div className="text-sm text-blue-200 mt-1">Base HT</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{formatCurrency(calculations.roomCommissions)}</div>
            <div className="text-sm text-blue-200 mt-1">Commissions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{formatCurrency(calculations.roomTaxes)}</div>
            <div className="text-sm text-blue-200 mt-1">Taxes</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{formatCurrency(calculations.extrasTotal)}</div>
            <div className="text-sm text-blue-200 mt-1">Extras</div>
          </div>
        </div>
      </div>

      {/* FOOTER INFORMATIF */}
      <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>Tarifs calculés automatiquement par le système</span>
          </div>
        </div>
      </div>
    </div>
  );
});

Step3Tarification.displayName = 'Step4Tarification';
export default Step3Tarification;