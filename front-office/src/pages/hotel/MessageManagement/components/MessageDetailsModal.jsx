import { useState } from 'react';
import { 
  X, User, Mail, Phone, Calendar, MessageSquare, 
  Send, CheckCircle, AlertCircle, Loader, Clock
} from 'lucide-react';

/**
 * 📄 Modal de détails d'un message avec formulaire de réponse
 * ✅ Optimisé pour React Query
 */
const MessageDetailsModal = ({ 
  message, 
  onClose, 
  onStatusChange, 
  onDelete,
  onRepondreMessage, // ✅ NOUVEAU : callback pour envoyer la réponse
  isReplying,        // ✅ NOUVEAU : état de chargement depuis React Query
  getStatusColor,
  getTypeDemandeLabel,
  formatDate 
}) => {
  // ==================== ÉTATS ====================
  const [reponse, setReponse] = useState('');
  const [localError, setLocalError] = useState('');

  // ==================== HANDLERS ====================

  /**
   * Envoyer la réponse
   */
  const handleSubmitReponse = async (e) => {
    e.preventDefault();

    if (!reponse.trim()) {
      setLocalError('Veuillez saisir une réponse');
      return;
    }

    if (reponse.trim().length < 10) {
      setLocalError('La réponse doit contenir au moins 10 caractères');
      return;
    }

    setLocalError('');

    // ✅ Appeler le callback du parent (qui utilise React Query)
    onRepondreMessage(message.id, reponse);
    
    // ✅ Réinitialiser le formulaire
    setReponse('');
  };

  /**
   * Annuler la réponse
   */
  const handleCancel = () => {
    if (reponse.trim() && !window.confirm('Voulez-vous vraiment annuler ? Votre réponse sera perdue.')) {
      return;
    }
    setReponse('');
    setLocalError('');
  };

  // ==================== RENDER ====================

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        
        {/* ==================== HEADER ==================== */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">Détails du message</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Fermer"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="px-4 py-2 rounded-full text-sm font-semibold bg-white/20">
              {getTypeDemandeLabel(message.type_demande)}
            </span>
            <span className="text-sm opacity-80 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              {formatDate(message.created_at)}
            </span>
            {message.est_repondu && (
              <span className="px-3 py-1 bg-green-500 text-white rounded-full text-xs font-bold flex items-center gap-1">
                <CheckCircle className="h-3 w-3" />
                Répondu
              </span>
            )}
          </div>
        </div>

        {/* ==================== BODY ==================== */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-6">
            
            {/* Erreur locale */}
            {localError && (
              <div className="bg-red-50 border-2 border-red-200 text-red-800 px-6 py-4 rounded-2xl flex items-center gap-3 animate-fade-in">
                <AlertCircle className="h-5 w-5 flex-shrink-0" />
                <p className="font-semibold">{localError}</p>
              </div>
            )}

            {/* Informations de contact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoItem icon={<User />} label="Nom" value={message.nom} />
              <InfoItem icon={<Mail />} label="Email" value={message.email} />
              {message.telephone && (
                <InfoItem icon={<Phone />} label="Téléphone" value={message.telephone} />
              )}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Statut
                </label>
                <select
                  value={message.statut}
                  onChange={(e) => onStatusChange(message.id, e.target.value)}
                  className={`w-full px-4 py-2 rounded-xl border-2 font-semibold ${getStatusColor(message.statut)}`}
                >
                  <option value="nouveau">Non lu</option>
                  <option value="lu">Lu</option>
                  <option value="traite">Traité</option>
                  <option value="archive">Archivé</option>
                </select>
              </div>
            </div>

            {/* Informations de réservation */}
            {message.date_arrivee && (
              <div className="bg-blue-50 rounded-2xl p-4 border border-blue-200">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  Informations de réservation
                </h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Arrivée :</span>
                    <p className="font-semibold text-gray-900">{message.date_arrivee}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Départ :</span>
                    <p className="font-semibold text-gray-900">{message.date_depart}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Personnes :</span>
                    <p className="font-semibold text-gray-900">{message.nombre_personnes}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Sujet */}
            <div>
              <h3 className="font-bold text-gray-900 mb-2 text-lg">Sujet</h3>
              <p className="text-gray-700 text-base">{message.sujet}</p>
            </div>

            {/* Message original */}
            <div>
              <h3 className="font-bold text-gray-900 mb-2 text-lg flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Message du client
              </h3>
              <div className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{message.message}</p>
              </div>
            </div>

            {/* ==================== RÉPONSE EXISTANTE ==================== */}
            {message.reponse && (
              <div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  Votre réponse
                </h3>
                <div className="bg-gradient-to-br from-green-50 to-blue-50 rounded-2xl p-5 border-2 border-green-200">
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed mb-3">{message.reponse}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-600 pt-3 border-t border-green-200">
                    <Clock className="h-4 w-4" />
                    <span>Répondu le {formatDate(message.repondu_at)}</span>
                    {message.repondeur && (
                      <>
                        <span>•</span>
                        <span>par {message.repondeur.prenom} {message.repondeur.nom}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ==================== FORMULAIRE DE RÉPONSE ==================== */}
            {!message.reponse && (
              <div>
                <h3 className="font-bold text-gray-900 mb-3 text-lg flex items-center gap-2">
                  <Send className="h-5 w-5 text-blue-600" />
                  Répondre au client
                </h3>
                
                <form onSubmit={handleSubmitReponse} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Votre réponse <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={reponse}
                      onChange={(e) => setReponse(e.target.value)}
                      rows="6"
                      placeholder="Saisissez votre réponse détaillée au client..."
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200 resize-none"
                      disabled={isReplying}
                    />
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-xs text-gray-500">
                        Minimum 10 caractères - {reponse.length}/5000
                      </p>
                      {reponse.length >= 10 && (
                        <span className="text-xs text-green-600 font-semibold">
                          ✓ Prêt à envoyer
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <p className="text-sm text-blue-800 flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span>
                        Votre réponse sera envoyée par email à <strong>{message.email}</strong>. 
                        Le statut du message sera automatiquement changé en "Traité".
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      disabled={isReplying || !reponse.trim() || reponse.length < 10}
                      className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white py-4 px-6 rounded-xl font-bold transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isReplying ? (
                        <>
                          <Loader className="h-5 w-5 animate-spin" />
                          <span>Envoi en cours...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5" />
                          <span>Envoyer la réponse</span>
                        </>
                      )}
                    </button>
                    
                    {reponse.trim() && (
                      <button
                        type="button"
                        onClick={handleCancel}
                        disabled={isReplying}
                        className="px-6 py-4 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-colors disabled:opacity-50"
                      >
                        Annuler
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* ==================== FOOTER ==================== */}
        <div className="border-t border-gray-200 p-6 flex items-center justify-between bg-gray-50 flex-shrink-0">
          <button
            onClick={() => onDelete(message.id)}
            className="flex items-center gap-2 px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-semibold transition-colors"
          >
            <X className="h-5 w-5" />
            Archiver
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl font-semibold transition-colors"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
};

// ==================== COMPOSANT HELPER ====================

const InfoItem = ({ icon, label, value }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
      <div className="text-blue-600">{icon}</div>
      {label}
    </label>
    <p className="text-gray-900 font-medium break-words">{value}</p>
  </div>
);

InfoItem.displayName = 'InfoItem';
MessageDetailsModal.displayName = 'MessageDetailsModal';

export default MessageDetailsModal;