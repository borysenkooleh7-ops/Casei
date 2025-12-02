import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Database, CheckCircle2, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

function normalizeBookId(currentBookId) {
  const bookNameMap = {
    'genesis': 'genesis',
    'exodo': 'exodo',
    'levitico': 'levitico',
    'numeros': 'numeros',
    'deuteronomio': 'deuteronomio',
    'josue': 'josue',
    'juizes': 'juizes',
    'rute': 'rute',
    '1-samuel': '1-samuel',
    '2-samuel': '2-samuel',
    '1-reis': '1-reis',
    '2-reis': '2-reis',
    '1-cronicas': '1-cronicas',
    '2-cronicas': '2-cronicas',
    'esdras': 'esdras',
    'neemias': 'neemias',
    'ester': 'ester',
    'jo': 'jo',
    'salmos': 'salmos',
    'proverbios': 'proverbios',
    'eclesiastes': 'eclesiastes',
    'canticos': 'canticos',
    'isaias': 'isaias',
    'jeremias': 'jeremias',
    'lamentacoes': 'lamentacoes',
    'ezequiel': 'ezequiel',
    'daniel': 'daniel',
    'oseias': 'oseias',
    'joel': 'joel',
    'amos': 'amos',
    'obadias': 'obadias',
    'jonas': 'jonas',
    'miqueias': 'miqueias',
    'naum': 'naum',
    'habacuque': 'habacuque',
    'sofonias': 'sofonias',
    'ageu': 'ageu',
    'zacarias': 'zacarias',
    'malaquias': 'malaquias',
    'mateus': 'mateus',
    'marcos': 'marcos',
    'lucas': 'lucas',
    'joao': 'joao',
    'atos': 'atos',
    'romanos': 'romanos',
    '1-corintios': '1-corintios',
    '2-corintios': '2-corintios',
    'galatas': 'galatas',
    'efesios': 'efesios',
    'filipenses': 'filipenses',
    'colossenses': 'colossenses',
    '1-tessalonicenses': '1-tessalonicenses',
    '2-tessalonicenses': '2-tessalonicenses',
    '1-timoteo': '1-timoteo',
    '2-timoteo': '2-timoteo',
    'tito': 'tito',
    'filemom': 'filemom',
    'hebreus': 'hebreus',
    'tiago': 'tiago',
    '1-pedro': '1-pedro',
    '2-pedro': '2-pedro',
    '1-joao': '1-joao',
    '2-joao': '2-joao',
    '3-joao': '3-joao',
    'judas': 'judas',
    'apocalipse': 'apocalipse'
  };

  let baseName = currentBookId.replace(/-\d+$/, '');
  
  baseName = baseName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  const normalizedName = bookNameMap[baseName] || baseName;
  
  return `${normalizedName}-1`;
}

export default function MigrarBibleVerse() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('idle');
  const [progresso, setProgresso] = useState(0);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, migrados: 0, erros: 0 });

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, time: new Date().toLocaleTimeString() }]);
  };

  const executarMigracao = async () => {
    setStatus('running');
    setLogs([]);
    setProgresso(0);

    try {
      addLog('🔍 Buscando todos os versículos...', 'info');
      
      const allVerses = await base44.entities.BibleVerse.list();
      const total = allVerses.length;
      
      addLog(`✅ Encontrados ${total} versículos`, 'success');
      setStats({ total, migrados: 0, erros: 0 });

      const versesByBook = {};
      allVerses.forEach(verse => {
        if (!versesByBook[verse.bookId]) {
          versesByBook[verse.bookId] = [];
        }
        versesByBook[verse.bookId].push(verse);
      });

      const bookIds = Object.keys(versesByBook);
      addLog(`📚 Identificados ${bookIds.length} livros únicos`, 'info');

      let migrados = 0;
      let erros = 0;

      for (let i = 0; i < bookIds.length; i++) {
        const oldBookId = bookIds[i];
        const newBookId = normalizeBookId(oldBookId);
        const verses = versesByBook[oldBookId];

        if (oldBookId === newBookId) {
          addLog(`⏭️ Pulando "${oldBookId}" (já está correto)`, 'info');
          migrados += verses.length;
          setProgresso(Math.round(((i + 1) / bookIds.length) * 100));
          continue;
        }

        addLog(`🔄 Migrando "${oldBookId}" → "${newBookId}" (${verses.length} versículos)`, 'info');

        try {
          const newVerses = verses.map(v => ({
            bookId: newBookId,
            chapterNumber: v.chapterNumber,
            verseNumber: v.verseNumber,
            text: v.text
          }));

          const batchSize = 50;
          for (let j = 0; j < newVerses.length; j += batchSize) {
            const batch = newVerses.slice(j, j + batchSize);
            await base44.entities.BibleVerse.bulkCreate(batch);
          }

          for (const verse of verses) {
            await base44.entities.BibleVerse.delete(verse.id);
          }

          migrados += verses.length;
          addLog(`✅ "${oldBookId}" migrado com sucesso!`, 'success');
        } catch (error) {
          erros += verses.length;
          addLog(`❌ Erro ao migrar "${oldBookId}": ${error.message}`, 'error');
        }

        setStats({ total, migrados, erros });
        setProgresso(Math.round(((i + 1) / bookIds.length) * 100));
      }

      addLog('🎉 Migração concluída!', 'success');
      setStatus('success');

    } catch (error) {
      addLog(`❌ Erro fatal: ${error.message}`, 'error');
      setStatus('error');
    }
  };

  return (
    <div 
      className="min-h-screen py-6 px-4"
      style={{ backgroundColor: "#F7EADF" }}
    >
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate(createPageUrl("Dashboard"))}
          className="mb-4"
          style={{ color: "#2E2622" }}
          disabled={status === 'running'}
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Voltar
        </Button>

        <Card className="border-none shadow-xl mb-6">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: "#E66959" }}
              >
                <Database className="w-6 h-6 text-white" />
              </div>
              <div>
                <CardTitle style={{ color: "#2E2622" }}>
                  Migração de BibleVerse
                </CardTitle>
                <p className="text-sm" style={{ color: "#2E2622", opacity: 0.6 }}>
                  Padronizar bookId para formato "nome-livro-1"
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <Alert>
              <AlertTriangle className="h-5 w-5" style={{ color: "#E66959" }} />
              <AlertDescription>
                <strong>Atenção:</strong> Esta operação vai:
                <ul className="list-disc ml-5 mt-2 space-y-1">
                  <li>Criar novos registros com bookId padronizado</li>
                  <li>Deletar os registros antigos</li>
                  <li>Pode levar alguns minutos</li>
                </ul>
              </AlertDescription>
            </Alert>

            {status === 'idle' && (
              <Button
                onClick={executarMigracao}
                className="w-full h-12 rounded-full text-base font-semibold"
                style={{ backgroundColor: "#E66959" }}
              >
                <Database className="w-5 h-5 mr-2" />
                Iniciar Migração
              </Button>
            )}

            {status === 'running' && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2" style={{ color: "#2E2622" }}>
                    <span>Progresso</span>
                    <span>{progresso}%</span>
                  </div>
                  <Progress value={progresso} className="h-2" />
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold" style={{ color: "#2E2622" }}>{stats.total}</p>
                    <p className="text-xs" style={{ color: "#2E2622", opacity: 0.6 }}>Total</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold" style={{ color: "#32CD32" }}>{stats.migrados}</p>
                    <p className="text-xs" style={{ color: "#2E2622", opacity: 0.6 }}>Migrados</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold" style={{ color: "#DC143C" }}>{stats.erros}</p>
                    <p className="text-xs" style={{ color: "#2E2622", opacity: 0.6 }}>Erros</p>
                  </div>
                </div>
              </div>
            )}

            {status === 'success' && (
              <Alert>
                <CheckCircle2 className="h-5 w-5" style={{ color: "#32CD32" }} />
                <AlertDescription>
                  <strong>Migração concluída!</strong>
                  <br />
                  {stats.migrados} versículos migrados com sucesso.
                  {stats.erros > 0 && ` ${stats.erros} erros encontrados.`}
                </AlertDescription>
              </Alert>
            )}

            {logs.length > 0 && (
              <div>
                <h4 className="font-semibold mb-3" style={{ color: "#2E2622" }}>
                  Logs da Migração
                </h4>
                <div 
                  className="p-4 rounded-xl max-h-96 overflow-y-auto space-y-2 font-mono text-xs"
                  style={{ backgroundColor: "#2E2622" + "05" }}
                >
                  {logs.map((log, index) => (
                    <div key={index} style={{ 
                      color: log.type === 'error' ? '#DC143C' : 
                             log.type === 'success' ? '#32CD32' : '#2E2622'
                    }}>
                      <span style={{ opacity: 0.5 }}>[{log.time}]</span> {log.message}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}