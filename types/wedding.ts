export type ElementType = 'RSVP_FORM' | 'GUESTBOOK' | 'PHOTO_ALBUM' | 'MAP' | 'TEXT' | 'IMAGE';

export interface AnimationConfig {
  type: 'fade-up' | 'fade-down' | 'zoom-in' | 'none';
  duration: number;
  delay: number;
}

export interface EnvelopeSettings {
  theme_color: string;
  invitation_text: string;
  seal_content: string; 
  is_enabled: boolean;
  opening_type: 'envelope' | 'door' | 'double-door';
  bg_image?: string;    // Đường dẫn họa tiết Canva
  seal_image?: string;  // Đường dẫn con dấu sáp PNG
  button_text?: string; // Chữ trên nút mở thiệp
  top_title?: string;
  motion_speed?: number;
  // 3 Trường Mới Thêm:
  groom_name?: string;
  bride_name?: string;
  font_family?: string;
  top_title_size?: string;
  name_font_size?:number ;
  layout_style?: 'split' | 'top' | 'bottom';
  text_color?: string;
  invitation_size ?:number ;
}

export interface ElementSettings {
  // --- CHUNG ---
  width: number;            
  animation?: AnimationConfig;

  // --- VĂN BẢN (TEXT) ---
  content?: string;
  fontSize?: number;        
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  fontFamily?: string;
  lineHeight?: number;
  fontWeight?: string | number;

  // --- HÌNH ẢNH (IMAGE & ALBUM) ---
  imageUrl?: string;        
  objectFit?: 'cover' | 'contain';
  images?: string[];        
  albumLayout?: 'grid' | 'carousel' | 'tiktok';
  

  // --- FORM (RSVP_FORM) ---
  buttonText?: string;
  buttonBg?: string;
  formTextColor?: string;
  formOpacity?: number;     
  formBlur?: number;        
  questions?: Array<{
    id: string;
    label: string;
    type: 'text' | 'radio' | 'textarea' | 'number';
    required: boolean;
    options?: string[];
    formLayout?: 'classic' | 'glass' | 'minimal' | 'magazine'| 'modern-card'; // Thêm dòng này
    // CẬP NHẬT: Đồng bộ với logic formatResponses trong CommentWall
    isName?: boolean;    
    isComment?: boolean; 
    isNameField?: boolean;    // Đánh dấu ô nhập tên khách
    isCommentField?: boolean; // Đánh dấu ô nhập lời chúc
  }>;

  // --- BẢN ĐỒ & GUESTBOOK ---
  mapUrl?: string;
  wallTitle?: string;
  // CẬP NHẬT: Thêm layoutType để Admin có thể chọn kiểu hiển thị lời chúc
  
  layoutType?: 'grid' | 'bubbles' | 'stack';       

  // --- FALLBACK ---
  [key: string]: any; 
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  x: number;                
  y: number;                
  zIndex: number;           
  settings: ElementSettings;
}

export interface Section {
  id: string;
  wedding_id: string;
  order_index: number;
  bg_url: string;
  bg_type: 'image' | 'video' | 'color';

  elements: CanvasElement[];
  bg_color?: string; // Thêm dòng này để hỗ trợ Layout 0 (No background)
}

export interface Wedding {
  id: string;
  slug: string;
  groom_name: string;
  bride_name: string;
  music_url?: string | null;
  envelope_settings: EnvelopeSettings;
  sections: Section[];
  created_at?: string;
}