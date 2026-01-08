-- Create transactions table for income and expenses
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('income', 'expense')),
  category TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  description TEXT,
  transaction_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create alumni_plus_requests table for upgrade requests
CREATE TABLE IF NOT EXISTS public.alumni_plus_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  payment_proof_url TEXT,
  payment_method TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  notes TEXT,
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create transaction_categories table
CREATE TABLE IF NOT EXISTS public.transaction_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('income', 'expense')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default transaction categories
INSERT INTO public.transaction_categories (name, type) VALUES
  ('Iuran Bulanan', 'income'),
  ('Alumni+ Subscription', 'income'),
  ('Donasi', 'income'),
  ('Event', 'income'),
  ('Operasional', 'expense'),
  ('Event', 'expense'),
  ('Marketing', 'expense'),
  ('Lain-lain', 'expense')
ON CONFLICT DO NOTHING;

-- Enable RLS
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alumni_plus_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies for transactions
CREATE POLICY "Finance admins can view all transactions"
  ON public.transactions FOR SELECT
  USING (has_role(auth.uid(), 'superadmin') OR has_role(auth.uid(), 'finance'));

CREATE POLICY "Finance admins can insert transactions"
  ON public.transactions FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'superadmin') OR has_role(auth.uid(), 'finance'));

CREATE POLICY "Finance admins can update transactions"
  ON public.transactions FOR UPDATE
  USING (has_role(auth.uid(), 'superadmin') OR has_role(auth.uid(), 'finance'));

CREATE POLICY "Finance admins can delete transactions"
  ON public.transactions FOR DELETE
  USING (has_role(auth.uid(), 'superadmin') OR has_role(auth.uid(), 'finance'));

-- RLS Policies for alumni_plus_requests
CREATE POLICY "Alumni can view their own requests"
  ON public.alumni_plus_requests FOR SELECT
  USING (auth.uid() = user_id OR has_role(auth.uid(), 'superadmin') OR has_role(auth.uid(), 'finance'));

CREATE POLICY "Alumni can create their own requests"
  ON public.alumni_plus_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Finance admins can manage all requests"
  ON public.alumni_plus_requests FOR ALL
  USING (has_role(auth.uid(), 'superadmin') OR has_role(auth.uid(), 'finance'));

-- RLS Policies for transaction_categories
CREATE POLICY "Anyone can view categories"
  ON public.transaction_categories FOR SELECT
  USING (true);

CREATE POLICY "Finance admins can manage categories"
  ON public.transaction_categories FOR ALL
  USING (has_role(auth.uid(), 'superadmin') OR has_role(auth.uid(), 'finance'));

-- Create trigger for updated_at
CREATE TRIGGER update_transactions_updated_at
  BEFORE UPDATE ON public.transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_alumni_plus_requests_updated_at
  BEFORE UPDATE ON public.alumni_plus_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();