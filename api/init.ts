import type { VercelRequest, VercelResponse } from '@vercel/node';
import fetch from 'node-fetch';

const HUIT_BASE_URL = 'https://sinhvien.huit.edu.vn';
const HUIT_FORM_URL = `${HUIT_BASE_URL}/tra-cuu-thong-tin.html`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const response = await fetch(HUIT_FORM_URL, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
        'Referer': `${HUIT_BASE_URL}/`
      }
    });
    const setCookies = response.headers.raw()['set-cookie'] || [];
    const html = await response.text();
    
    const tokenMatch = html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);
    const ncformMatch = html.match(/name="__ncforminfo"[^>]*value="([^"]+)"/);
    
    if (!tokenMatch || !ncformMatch) {
      const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      return res.status(500).json({ 
        success: false, 
        error: 'Không lấy được token/ncforminfo từ HUIT',
        status: response.status,
        hasToken: Boolean(tokenMatch),
        hasNcform: Boolean(ncformMatch),
        title: titleMatch ? titleMatch[1].trim() : null,
        htmlLength: html.length
      });
    }
    
    return res.json({
      success: true,
      token: tokenMatch[1],
      ncforminfo: ncformMatch[1],
      cookies: setCookies
    });
  } catch (err: any) {
    return res.status(500).json({ 
      success: false, 
      error: err.message || 'Internal error' 
    });
  }
}
