import { AlertTriangle, Bell } from "lucide-react";

 const AlertesWidget = ({ alertes = [] }) => {
  const getAlertIcon = (type) => {
    switch (type) {
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-orange-500" />;
      case "success":
        return <Bell className="w-5 h-5 text-green-500" />;
      case "info":
        return <Bell className="w-5 h-5 text-blue-500" />;
      default:
        return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  const getAlertBg = (type) => {
    switch (type) {
      case "warning":
        return "bg-orange-50 border-orange-200";
      case "success":
        return "bg-green-50 border-green-200";
      case "info":
        return "bg-blue-50 border-blue-200";
      default:
        return "bg-gray-50 border-gray-200";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          Alertes et notifications
        </h3>

        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
          {alertes.filter((a) => a.priorite === "haute").length}
        </span>
      </div>

      <div className="space-y-3">
        {alertes.length > 0 ? (
          alertes.map((alerte) => (
            <div
              key={alerte.id}
              className={`flex items-start p-4 rounded-lg border ${getAlertBg(
                alerte.type
              )}`}
            >
              <div className="mr-3 mt-0.5">{getAlertIcon(alerte.type)}</div>

              <div className="flex-1">
                <p className="font-medium text-gray-900 text-sm mb-1">
                  {alerte.titre}
                </p>
                <p className="text-sm text-gray-600">{alerte.message}</p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500">Aucune alerte disponible.</p>
        )}
      </div>

      <button className="w-full mt-4 text-blue-600 hover:text-blue-700 font-medium text-sm py-2 transition-colors">
        Voir toutes les notifications →
      </button>
    </div>
  );
};
export default AlertesWidget;