<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réponse à votre message</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f7fa;">
    <table role="presentation" style="width: 100%; border-collapse: collapse;">
        <tr>
            <td align="center" style="padding: 40px 0;">
                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); border-radius: 12px; overflow: hidden;">
                    
                    <!-- Header -->
                    <tr>
                        <td style="background: linear-gradient(135deg, #3B82F6 0%, #8B5CF6 100%); padding: 40px; text-align: center;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">
                                {{ $hotelNom }}
                            </h1>
                            <p style="margin: 10px 0 0 0; color: #E0E7FF; font-size: 14px;">
                                Réponse à votre demande
                            </p>
                        </td>
                    </tr>

                    <!-- Greeting -->
                    <tr>
                        <td style="padding: 40px 40px 20px 40px;">
                            <h2 style="margin: 0 0 20px 0; color: #1F2937; font-size: 20px; font-weight: 600;">
                                Bonjour {{ $nomClient }},
                            </h2>
                            <p style="margin: 0; color: #6B7280; font-size: 16px; line-height: 1.6;">
                                Nous avons bien reçu votre message et nous vous remercions de votre intérêt pour notre établissement.
                            </p>
                        </td>
                    </tr>

                    <!-- Original Message -->
                    <tr>
                        <td style="padding: 0 40px 20px 40px;">
                            <div style="background-color: #F3F4F6; border-left: 4px solid #3B82F6; padding: 20px; border-radius: 8px;">
                                <p style="margin: 0 0 10px 0; color: #6B7280; font-size: 12px; text-transform: uppercase; font-weight: 600;">
                                    Votre message
                                </p>
                                <p style="margin: 0 0 10px 0; color: #1F2937; font-size: 16px; font-weight: 600;">
                                    {{ $sujetOriginal }}
                                </p>
                                <p style="margin: 0; color: #4B5563; font-size: 14px; line-height: 1.6;">
                                    {{ Str::limit($messageOriginal, 200) }}
                                </p>
                            </div>
                        </td>
                    </tr>

                    <!-- Response -->
                    <tr>
                        <td style="padding: 0 40px 40px 40px;">
                            <div style="background: linear-gradient(135deg, #EFF6FF 0%, #F3E8FF 100%); border: 2px solid #3B82F6; padding: 25px; border-radius: 12px;">
                                <p style="margin: 0 0 15px 0; color: #3B82F6; font-size: 14px; text-transform: uppercase; font-weight: 700;">
                                    📨 Notre réponse
                                </p>
                                <p style="margin: 0; color: #1F2937; font-size: 15px; line-height: 1.8; white-space: pre-wrap;">{{ $reponse }}</p>
                            </div>
                        </td>
                    </tr>

                    <!-- Signature -->
                    <tr>
                        <td style="padding: 0 40px 40px 40px;">
                            <p style="margin: 0 0 10px 0; color: #6B7280; font-size: 14px;">
                                Cordialement,
                            </p>
                            <p style="margin: 0 0 5px 0; color: #1F2937; font-size: 16px; font-weight: 600;">
                                {{ $repondeurNom }}
                            </p>
                            <p style="margin: 0; color: #3B82F6; font-size: 14px; font-weight: 600;">
                                {{ $hotelNom }}
                            </p>
                        </td>
                    </tr>

                    <!-- Contact Info -->
                    <tr>
                        <td style="padding: 30px 40px; background-color: #F9FAFB; border-top: 1px solid #E5E7EB;">
                            <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="padding: 0; text-align: center;">
                                        <p style="margin: 0 0 15px 0; color: #6B7280; font-size: 13px; font-weight: 600; text-transform: uppercase;">
                                            Besoin d'aide ? Contactez-nous
                                        </p>
                                        <p style="margin: 0;">
                                            @if($hotelEmail)
                                            <a href="mailto:{{ $hotelEmail }}" style="color: #3B82F6; text-decoration: none; font-size: 14px; margin: 0 10px;">
                                                ✉️ {{ $hotelEmail }}
                                            </a>
                                            @endif
                                            
                                            @if($hotelTelephone)
                                            <a href="tel:{{ $hotelTelephone }}" style="color: #3B82F6; text-decoration: none; font-size: 14px; margin: 0 10px;">
                                                📞 {{ $hotelTelephone }}
                                            </a>
                                            @endif
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="padding: 20px 40px; background-color: #1F2937; text-align: center;">
                            <p style="margin: 0; color: #9CA3AF; font-size: 12px; line-height: 1.6;">
                                Vous recevez cet email car vous avez contacté {{ $hotelNom }}.
                                <br>
                                © {{ date('Y') }} {{ $hotelNom }}. Tous droits réservés.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>