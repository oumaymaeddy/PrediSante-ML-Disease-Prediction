import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

//  Composant d'avertissement médical
export function LegalDisclaimer() {
  return (
    <div className="bg-white rounded-lg shadow-lg p-6 max-w-2xl mx-auto my-8">
      <div className="flex items-start space-x-4">
        <AlertTriangle className="h-6 w-6 text-amber-500 flex-shrink-0 mt-1" />
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Avertissement Médical Important
          </h2>
          
          <div className="prose prose-sm text-gray-600 space-y-2">
            <p>
              Cette application est un outil de dépistage préliminaire et ne remplace en aucun cas :
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Une consultation médicale professionnelle</li>
              <li>Un diagnostic médical</li>
              <li>Un avis médical personnalisé</li>
            </ul>

            <p className="font-medium text-gray-700">
              En cas de symptômes ou d'inquiétudes concernant votre santé :
            </p>
            <ul className="list-disc pl-5 space-y-1 text-gray-600">
              <li>Consultez immédiatement un professionnel de santé</li>
              <li>Ne modifiez pas vos traitements actuels</li>
              <li>Ne retardez pas une consultation médicale</li>
            </ul>

            <div className="bg-blue-50 p-4 rounded-md mt-4">
              <div className="flex">
                <Info className="h-5 w-5 text-blue-400" />
                <p className="ml-3 text-sm text-blue-700">
                  Les résultats fournis sont basés sur des données statistiques et ne constituent pas un diagnostic médical.
                </p>
              </div>
            </div>

            <p className="text-sm text-gray-500 mt-4">
              © 2025 PrédiSanté. Cette application utilise des algorithmes basés sur des études cliniques publiées, mais nécessite une validation médicale continue.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}