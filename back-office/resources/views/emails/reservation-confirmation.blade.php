<!-- resources/views/emails/reservation-confirmation.blade.php -->

<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmation de Réservation</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #333333;
            background-color: #f4f7fa;
            padding: 20px;
        }

        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #ffffff;
            padding: 40px 30px;
            text-align: center;
        }

        .header h1 {
            font-size: 28px;
            margin-bottom: 10px;
            font-weight: 700;
        }

        .header p {
            font-size: 16px;
            opacity: 0.95;
        }

        .success-badge {
            display: inline-block;
            background-color: rgba(255, 255, 255, 0.2);
            padding: 8px 20px;
            border-radius: 20px;
            font-size: 14px;
            margin-top: 15px;
        }

        .content {
            padding: 40px 30px;
        }

        .greeting {
            font-size: 20px;
            font-weight: 600;
            color: #1a202c;
            margin-bottom: 20px;
        }

        .intro-text {
            font-size: 16px;
            color: #4a5568;
            margin-bottom: 30px;
            line-height: 1.8;
        }

        .reservation-card {
            background-color: #f7fafc;
            border-left: 4px solid #667eea;
            padding: 25px;
            border-radius: 8px;
            margin: 25px 0;
        }

        .reservation-number {
            font-size: 14px;
            color: #718096;
            margin-bottom: 8px;
        }

        .reservation-ref {
            font-size: 24px;
            font-weight: 700;
            color: #667eea;
            letter-spacing: 1px;
        }

        .section-title {
            font-size: 18px;
            font-weight: 700;
            color: #2d3748;
            margin: 30px 0 20px 0;
            padding-bottom: 10px;
            border-bottom: 2px solid #e2e8f0;
        }

        .info-grid {
            display: table;
            width: 100%;
            margin: 15px 0;
        }

        .info-row {
            display: table-row;
        }

        .info-label {
            display: table-cell;
            padding: 12px 0;
            font-size: 14px;
            color: #718096;
            width: 40%;
        }

        .info-value {
            display: table-cell;
            padding: 12px 0;
            font-size: 14px;
            color: #2d3748;
            font-weight: 600;
        }

        .price-section {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #ffffff;
            padding: 25px;
            border-radius: 8px;
            margin: 25px 0;
            text-align: center;
        }

        .price-label {
            font-size: 14px;
            opacity: 0.9;
            margin-bottom: 8px;
        }

        .price-amount {
            font-size: 36px;
            font-weight: 700;
            margin-bottom: 5px;
        }

        .price-status {
            font-size: 13px;
            background-color: rgba(255, 255, 255, 0.2);
            padding: 5px 15px;
            border-radius: 15px;
            display: inline-block;
            margin-top: 10px;
        }

        .services-list {
            background-color: #f7fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 15px 0;
        }

        .service-item {
            padding: 10px 0;
            border-bottom: 1px solid #e2e8f0;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }

        .service-item:last-child {
            border-bottom: none;
        }

        .service-name {
            font-size: 14px;
            color: #2d3748;
        }

        .service-price {
            font-size: 14px;
            font-weight: 600;
            color: #667eea;
        }

        .next-steps {
            background-color: #edf2f7;
            padding: 25px;
            border-radius: 8px;
            margin: 25px 0;
        }

        .step {
            display: flex;
            margin: 15px 0;
        }

        .step-number {
            width: 30px;
            height: 30px;
            background-color: #667eea;
            color: #ffffff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 14px;
            flex-shrink: 0;
            margin-right: 15px;
        }

        .step-content {
            flex: 1;
        }

        .step-title {
            font-size: 15px;
            font-weight: 600;
            color: #2d3748;
            margin-bottom: 5px;
        }

        .step-description {
            font-size: 13px;
            color: #718096;
            line-height: 1.5;
        }

        .cta-button {
            display: block;
            width: 100%;
            padding: 16px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: #ffffff;
            text-align: center;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 16px;
            margin: 25px 0;
            transition: transform 0.2s;
        }

        .cta-button:hover {
            transform: translateY(-2px);
        }

        .support-section {
            background-color: #fffbeb;
            border: 1px solid #fbbf24;
            padding: 20px;
            border-radius: 8px;
            margin: 25px 0;
        }

        .support-title {
            font-size: 16px;
            font-weight: 600;
            color: #92400e;
            margin-bottom: 10px;
        }

        .support-text {
            font-size: 14px;
            color: #78350f;
            line-height: 1.6;
        }

        .support-contacts {
            margin-top: 15px;
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
        }

        .support-contact {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            color: #92400e;
        }

        .footer {
            background-color: #2d3748;
            color: #cbd5e0;
            padding: 30px;
            text-align: center;
        }

        .footer-links {
            margin: 15px 0;
        }

        .footer-link {
            color: #cbd5e0;
            text-decoration: none;
            margin: 0 15px;
            font-size: 13px;
        }

        .footer-link:hover {
            color: #ffffff;
        }

        .footer-text {
            font-size: 12px;
            color: #a0aec0;
            margin-top: 15px;
        }

        .divider {
            height: 1px;
            background-color: #e2e8f0;
            margin: 25px 0;
        }

        @media only screen and (max-width: 600px) {
            .email-container {
                border-radius: 0;
            }

            .header {
                padding: 30px 20px;
            }

            .content {
                padding: 30px 20px;
            }

            .header h1 {
                font-size: 24px;
            }

            .price-amount {
                font-size: 28px;
            }

            .info-label,
            .info-value {
                display: block;
                width: 100%;
            }

            .info-label {
                padding-bottom: 5px;
            }

            .info-value {
                padding-top: 0;
                padding-bottom: 15px;
            }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <h1>✓ Réservation Confirmée</h1>
            <p>Votre demande a été traitée avec succès</p>
            <div class="success-badge">
                Confirmation envoyée
            </div>
        </div>

        <!-- Content -->
        <div class="content">
            <!-- Greeting -->
            <div class="greeting">
                Bonjour {{ $client->prenom }} {{ $client->nom }},
            </div>

            <div class="intro-text">
                Nous sommes ravis de confirmer votre réservation. Tous les détails de votre séjour sont récapitulés ci-dessous. Conservez précieusement cet email, vous en aurez besoin lors de votre arrivée.
            </div>

            <!-- Reservation Card -->
            <div class="reservation-card">
                <div class="reservation-number">Numéro de réservation</div>
                <div class="reservation-ref">{{ $reservation->reference }}</div>
            </div>

            <!-- Client Information -->
            <h2 class="section-title">📋 Vos Informations</h2>
            <div class="info-grid">
                <div class="info-row">
                    <div class="info-label">Nom complet</div>
                    <div class="info-value">{{ $client->prenom }} {{ $client->nom }}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Email</div>
                    <div class="info-value">{{ $client->email }}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Téléphone</div>
                    <div class="info-value">{{ $client->telephone }}</div>
                </div>
                @if($client->CNI)
                <div class="info-row">
                    <div class="info-label">Document</div>
                    <div class="info-value">{{ $client->type_document }}: {{ $client->CNI }}</div>
                </div>
                @endif
            </div>

            <div class="divider"></div>

            <!-- Stay Details -->
            <h2 class="section-title">🏨 Détails du Séjour</h2>
            <div class="info-grid">
                <div class="info-row">
                    <div class="info-label">Hôtel</div>
                    <div class="info-value">{{ $reservation->chambre->hotel->nom ?? 'Hôtel Sélectionné' }}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Type de chambre</div>
                    <div class="info-value">{{ $reservation->chambre->type_chambre ?? 'Chambre Standard' }}</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Date d'arrivée</div>
                    <div class="info-value">{{ \Carbon\Carbon::parse($reservation->date_debut)->format('d/m/Y') }} à partir de 14h00</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Date de départ</div>
                    <div class="info-value">{{ \Carbon\Carbon::parse($reservation->date_fin)->format('d/m/Y') }} avant 12h00</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Durée du séjour</div>
                    <div class="info-value">{{ $reservation->nombre_nuits }} nuit(s)</div>
                </div>
                <div class="info-row">
                    <div class="info-label">Nombre de personnes</div>
                    <div class="info-value">{{ $reservation->nombre_personnes }} personne(s)</div>
                </div>
            </div>

            <!-- Services (if any) -->
            @if($reservation->services && $reservation->services->count() > 0)
            <div class="divider"></div>
            <h2 class="section-title">✨ Services Inclus</h2>
            <div class="services-list">
                @foreach($reservation->services as $service)
                <div class="service-item">
                    <div class="service-name">
                        {{ $service->service->nom ?? 'Service' }}
                        @if($service->quantity > 1)
                        <span style="color: #718096;"> × {{ $service->quantity }}</span>
                        @endif
                    </div>
                    <div class="service-price">{{ number_format($service->total_price, 2) }} MAD</div>
                </div>
                @endforeach
            </div>
            @endif

            <div class="divider"></div>

            <!-- 🆕 RÉCAPITULATIF FINANCIER DÉTAILLÉ -->
            <h2 class="section-title">💰 Récapitulatif Financier</h2>
            
            <!-- Détail Hébergement -->
            <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin-bottom: 15px;">
                <div style="font-weight: 600; color: #2d3748; margin-bottom: 10px;">Hébergement</div>
                <div class="info-grid">
                    <div class="info-row">
                        <div class="info-label">{{ $reservation->nombre_nuits }} nuit(s) × {{ number_format($reservation->prix_nuitee_ht, 2) }} MAD</div>
                        <div class="info-value">{{ number_format($reservation->prix_nuitee_ht * $reservation->nombre_nuits, 2) }} MAD</div>
                    </div>
                </div>
            </div>

            <!-- 🆕 Détail Services (si présents) -->
            @if($reservation->services && $reservation->services->count() > 0)
            <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin-bottom: 15px;">
                <div style="font-weight: 600; color: #2d3748; margin-bottom: 10px;">Services Additionnels</div>
                <div class="info-grid">
                    @php
                        $totalServices = 0;
                    @endphp
                    @foreach($reservation->services as $service)
                    @php
                        $totalServices += $service->total_price;
                    @endphp
                    <div class="info-row">
                        <div class="info-label">
                            {{ $service->service->nom ?? 'Service' }}
                            @if($service->quantity > 1)
                            ({{ $service->quantity }} × {{ number_format($service->unit_price, 2) }} MAD)
                            @endif
                        </div>
                        <div class="info-value">{{ number_format($service->total_price, 2) }} MAD</div>
                    </div>
                    @endforeach
                    <div class="info-row" style="border-top: 2px solid #e2e8f0; margin-top: 10px; padding-top: 10px;">
                        <div class="info-label" style="font-weight: 600;">Sous-total Services</div>
                        <div class="info-value" style="font-weight: 700; color: #667eea;">{{ number_format($totalServices, 2) }} MAD</div>
                    </div>
                </div>
            </div>
            @endif

            <!-- Sous-total HT -->
            <div class="info-grid" style="margin-top: 20px;">
                <div class="info-row" style="background-color: #edf2f7; padding: 10px 0;">
                    <div class="info-label" style="font-weight: 600; font-size: 15px;">Sous-total HT</div>
                    <div class="info-value" style="font-weight: 700; font-size: 15px;">{{ number_format($reservation->montant_ht, 2) }} MAD</div>
                </div>
            </div>

            <!-- Taxes -->
            <div style="background-color: #fffbeb; border: 1px solid #fbbf24; padding: 20px; border-radius: 8px; margin: 15px 0;">
                <div style="font-weight: 600; color: #92400e; margin-bottom: 10px;">Taxes et Frais</div>
                <div class="info-grid">
                    <div class="info-row">
                        <div class="info-label">TVA ({{ $facture->taux_tva }}%)</div>
                        <div class="info-value">{{ number_format($reservation->montant_tva, 2) }} MAD</div>
                    </div>
                    @if($facture->montant_taxe_sejour > 0)
                    <div class="info-row">
                        <div class="info-label">Taxe de séjour</div>
                        <div class="info-value">{{ number_format($facture->montant_taxe_sejour, 2) }} MAD</div>
                    </div>
                    @endif
                    @if($facture->montant_frais_service > 0)
                    <div class="info-row">
                        <div class="info-label">Frais de service</div>
                        <div class="info-value">{{ number_format($facture->montant_frais_service, 2) }} MAD</div>
                    </div>
                    @endif
                </div>
            </div>

            <!-- Total TTC -->
            <div class="price-section">
                <div class="price-label">Montant Total TTC</div>
                <div class="price-amount">{{ number_format($reservation->montant_ttc, 2) }} MAD</div>
                <div class="price-status">✓ Payé avec succès</div>
            </div>

            <!-- Informations Paiement -->
            <div style="background-color: #ecfdf5; border: 1px solid #10b981; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center;">
                <div style="color: #065f46; font-size: 14px;">
                    <strong>✓ Paiement confirmé</strong><br>
                    Transaction effectuée le {{ \Carbon\Carbon::parse($reservation->date_confirmation)->format('d/m/Y à H:i') }}<br>
                    Méthode: {{ ucfirst($reservation->mode_paiement) }}
                    @if($reservation->stripe_payment_intent_id)
                    <br><span style="font-size: 12px; color: #047857;">Réf: {{ $reservation->stripe_payment_intent_id }}</span>
                    @endif
                </div>
            </div>

            <!-- Next Steps -->
            <h2 class="section-title">📍 Prochaines Étapes</h2>
            <div class="next-steps">
                <div class="step">
                    <div class="step-number">1</div>
                    <div class="step-content">
                        <div class="step-title">Téléchargez votre facture</div>
                        <div class="step-description">
                            Cliquez sur le bouton ci-dessous pour télécharger votre facture officielle. Vous pouvez également la présenter à votre arrivée.
                        </div>
                    </div>
                </div>

                <div class="step">
                    <div class="step-number">2</div>
                    <div class="step-content">
                        <div class="step-title">Arrivée à l'hôtel</div>
                        <div class="step-description">
                            Présentez-vous à la réception avec votre numéro de réservation et une pièce d'identité. Le check-in est à partir de 14h00.
                        </div>
                    </div>
                </div>

                <div class="step">
                    <div class="step-number">3</div>
                    <div class="step-content">
                        <div class="step-title">Profitez de votre séjour</div>
                        <div class="step-description">
                            Notre équipe est à votre disposition pour rendre votre séjour inoubliable.
                        </div>
                    </div>
                </div>
            </div>

            <!-- 🆕 CTA Button - Télécharger Facture -->
            <a href="{{ route('factures.download', ['facture_id' => $facture->facture_id, 'token' => md5($facture->facture_id . $client->email)]) }}" class="cta-button" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%);">
                📥 Télécharger ma Facture (PDF)
            </a>

            <div style="text-align: center; margin-top: 10px;">
                <a href="{{ config('app.url') }}/reservations/{{ $reservation->reservation_id }}" style="color: #667eea; text-decoration: none; font-size: 14px;">
                    ou voir le détail de ma réservation en ligne →
                </a>
            </div>

            <!-- Support Section -->
            <div class="support-section">
                <div class="support-title">💬 Besoin d'Aide ?</div>
                <div class="support-text">
                    Notre équipe de support est disponible 24h/24 et 7j/7 pour répondre à toutes vos questions.
                </div>
                <div class="support-contacts">
                    <div class="support-contact">
                        📞 +212 5XX XX XX XX
                    </div>
                    <div class="support-contact">
                        ✉️ support@votrehotel.com
                    </div>
                </div>
            </div>

            <!-- Note -->
            <div style="margin-top: 30px; padding: 20px; background-color: #f7fafc; border-radius: 8px;">
                <p style="font-size: 14px; color: #4a5568; margin: 0;">
                    <strong>Note importante :</strong> En cas d'annulation, merci de nous contacter au moins 48h avant votre arrivée. Des frais d'annulation peuvent s'appliquer selon les conditions de votre réservation.
                </p>
            </div>

            <!-- Closing -->
            <div style="margin-top: 40px; text-align: center;">
                <p style="font-size: 16px; color: #2d3748; margin-bottom: 10px;">
                    Nous vous remercions pour votre confiance
                </p>
                <p style="font-size: 18px; font-weight: 700; color: #667eea;">
                    L'équipe {{ config('app.name') }}
                </p>
            </div>
        </div>

        <!-- Footer -->
        <div class="footer">
            <div style="font-size: 14px; margin-bottom: 15px;">
                <strong>{{ config('app.name') }}</strong>
            </div>

            <div class="footer-links">
                <a href="{{ config('app.url') }}" class="footer-link">Site Web</a>
                <a href="{{ config('app.url') }}/contact" class="footer-link">Contact</a>
                <a href="{{ config('app.url') }}/cgv" class="footer-link">CGV</a>
                <a href="{{ config('app.url') }}/politique-confidentialite" class="footer-link">Confidentialité</a>
            </div>

            <div class="footer-text">
                © {{ date('Y') }} {{ config('app.name') }}. Tous droits réservés.<br>
                Vous recevez cet email car vous avez effectué une réservation sur notre plateforme.<br>
                Réservation effectuée le {{ \Carbon\Carbon::parse($reservation->created_at)->format('d/m/Y à H:i') }}
            </div>
        </div>
    </div>
</body>
</html>