<?php

namespace App\Mail;

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Content;
use App\Models\Restaurant;

class RestaurantApproved extends Mailable
{
    use Queueable, SerializesModels;

    public $restaurant;

    /**
     * Create a new message instance.
     */
    public function __construct(Restaurant $restaurant)
    {
        $this->restaurant = $restaurant;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Ваш ресторан одобрен!'
        );
    }

public function content(): Content
{
    return new Content(
        view: 'emails.restaurant_approved',
        with: [
            'restaurant' => $this->restaurant
        ]
    );
}
}