import React, { useState, useEffect } from 'react';
import axios from 'axios';

function QuoteWidget() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        // QuoteSlate API - CORS habilitado
        const { data } = await axios.get('https://quoteslate.vercel.app/api/quotes/random');
        setQuote({
          content: data.quote,
          author: data.author
        });
        setLoading(false);
      } catch (err) {
        console.error('Error al cargar cita:', err);
        setLoading(false);
      }
    };
    fetchQuote();
  }, []);

  if (loading) {
    return (
      <div className="text-center my-3 text-muted small">
        Cargando cita inspiradora...
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="text-center my-3 text-muted small">
        "El descanso es tan importante como el viaje" — Proverbio
      </div>
    );
  }

  return (
    <div className="quote-widget">
      <blockquote className="blockquote mb-0">
        <p className="mb-1">"{quote.content}"</p>
        <footer className="blockquote-footer text-muted">{quote.author}</footer>
      </blockquote>
    </div>
  );
}

export default QuoteWidget;